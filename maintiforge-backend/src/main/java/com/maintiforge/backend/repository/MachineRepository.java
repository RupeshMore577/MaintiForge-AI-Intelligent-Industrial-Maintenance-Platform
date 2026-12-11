
package com.maintiforge.backend.repository;

import com.maintiforge.backend.entity.Machine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MachineRepository extends JpaRepository<Machine, Long> {

    boolean existsByMachineCode(String machineCode);

}
