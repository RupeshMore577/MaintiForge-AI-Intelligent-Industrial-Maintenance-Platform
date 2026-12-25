
package com.maintiforge.backend.controller;

import com.maintiforge.backend.service.ProfilePhotoService;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/auth/profile/photo")
public class ProfilePhotoController {

    private final ProfilePhotoService profilePhotoService;

    public ProfilePhotoController(
            ProfilePhotoService profilePhotoService) {

        this.profilePhotoService = profilePhotoService;
    }

    // UPLOAD PROFILE PHOTO
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadPhoto(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {

        String photoUrl = profilePhotoService.uploadPhoto(
                authentication.getName(),
                file
        );

        return ResponseEntity.ok(
                Map.of("profilePhotoUrl", photoUrl)
        );
    }

    // DISPLAY PROFILE PHOTO
    @GetMapping("/{filename:.+}")
    public ResponseEntity<Resource> getPhoto(
            @PathVariable String filename) {

        Resource photo = profilePhotoService.getPhoto(filename);

        MediaType contentType = filename.toLowerCase()
                .endsWith(".png")
                ? MediaType.IMAGE_PNG
                : MediaType.IMAGE_JPEG;

        return ResponseEntity.ok()
                .contentType(contentType)
                .header(
                        HttpHeaders.CACHE_CONTROL,
                        "no-cache, no-store, must-revalidate"
                )
                .body(photo);
    }
}
