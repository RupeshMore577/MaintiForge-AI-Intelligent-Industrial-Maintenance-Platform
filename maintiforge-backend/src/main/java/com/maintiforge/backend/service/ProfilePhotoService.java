
package com.maintiforge.backend.service;

import com.maintiforge.backend.entity.User;
import com.maintiforge.backend.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Iterator;
import java.util.Locale;
import java.util.UUID;

@Service
public class ProfilePhotoService {

    private final UserRepository userRepository;
    private final Path uploadDirectory;

    public ProfilePhotoService(
            UserRepository userRepository,
            @Value("${app.upload.profile-dir}") String uploadDirectory) {

        this.userRepository = userRepository;
        this.uploadDirectory = Path.of(uploadDirectory)
                .toAbsolutePath()
                .normalize();
    }

    @Transactional
    public String uploadPhoto(String email, MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select an image"
            );
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image size cannot exceed 5 MB"
            );
        }

        try {
            byte[] imageBytes = file.getBytes();

            String extension = validateImage(imageBytes);

            User user = userRepository.findByEmail(
                    email.trim().toLowerCase(Locale.ROOT)
            ).orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "User account not found"
            ));

            Files.createDirectories(uploadDirectory);

            String filename = UUID.randomUUID() + "." + extension;
            Path destination = uploadDirectory.resolve(filename)
                    .normalize();

            if (!destination.startsWith(uploadDirectory)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid file path"
                );
            }

            Files.write(destination, imageBytes);

            user.setProfilePhotoUrl(
                    "/api/auth/profile/photo/" + filename
            );

            userRepository.save(user);

            return user.getProfilePhotoUrl();

        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to save profile photo"
            );
        }
    }

    public Resource getPhoto(String filename) {

        if (filename == null ||
                !filename.matches(
                        "[a-fA-F0-9-]+\\.(jpg|png)"
                )) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid photo filename"
            );
        }

        try {
            Path filePath = uploadDirectory.resolve(filename)
                    .normalize();

            if (!filePath.startsWith(uploadDirectory)
                    || !Files.isRegularFile(filePath)) {

                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Profile photo not found"
                );
            }

            Resource resource = new UrlResource(
                    filePath.toUri()
            );

            if (!resource.exists() || !resource.isReadable()) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Profile photo not found"
                );
            }

            return resource;

        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to read profile photo"
            );
        }
    }

    private String validateImage(byte[] imageBytes) throws IOException {

        try (ImageInputStream input = ImageIO.createImageInputStream(
                new ByteArrayInputStream(imageBytes))) {

            if (input == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid image file"
                );
            }

            Iterator<ImageReader> readers =
                    ImageIO.getImageReaders(input);

            if (!readers.hasNext()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Only JPG and PNG images are supported"
                );
            }

            ImageReader reader = readers.next();

            try {
                reader.setInput(input);

                String format = reader.getFormatName()
                        .toLowerCase(Locale.ROOT);

                if (!format.equals("jpeg")
                        && !format.equals("jpg")
                        && !format.equals("png")) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Only JPG and PNG images are supported"
                    );
                }

                int width = reader.getWidth(0);
                int height = reader.getHeight(0);

                if (width <= 0 || height <= 0
                        || width > 6000 || height > 6000) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Image dimensions are not supported"
                    );
                }

                return format.equals("png") ? "png" : "jpg";

            } finally {
                reader.dispose();
            }
        }
    }
}
