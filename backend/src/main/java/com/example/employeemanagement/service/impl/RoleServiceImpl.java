package com.example.employeemanagement.service.impl;

import com.example.employeemanagement.dto.RoleDTO;
import com.example.employeemanagement.entity.Role;
import com.example.employeemanagement.exception.ResourceNotFoundException;
import com.example.employeemanagement.repository.EmployeeRepository;
import com.example.employeemanagement.repository.RoleRepository;
import com.example.employeemanagement.service.RoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoleServiceImpl implements RoleService {

    private final RoleRepository roleRepository;
    private final EmployeeRepository employeeRepository;

    @Override
    @Transactional(readOnly = true)
    public List<RoleDTO> getAllRoles() {
        return roleRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public RoleDTO getRoleById(Long id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + id));
        return mapToDTO(role);
    }

    @Override
    @Transactional
    public RoleDTO createRole(RoleDTO roleDTO) {
        if (roleRepository.existsByName(roleDTO.getName())) {
            throw new IllegalArgumentException("Role name '" + roleDTO.getName() + "' already exists");
        }

        Role role = Role.builder()
                .name(roleDTO.getName())
                .description(roleDTO.getDescription())
                .baseSalary(roleDTO.getBaseSalary())
                .build();

        Role savedRole = roleRepository.save(role);
        return mapToDTO(savedRole);
    }

    @Override
    @Transactional
    public RoleDTO updateRole(Long id, RoleDTO roleDTO) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + id));

        if (roleRepository.existsByNameAndIdNot(roleDTO.getName(), id)) {
            throw new IllegalArgumentException("Role name '" + roleDTO.getName() + "' already exists");
        }

        role.setName(roleDTO.getName());
        role.setDescription(roleDTO.getDescription());
        role.setBaseSalary(roleDTO.getBaseSalary());

        Role updatedRole = roleRepository.save(role);
        return mapToDTO(updatedRole);
    }

    @Override
    @Transactional
    public void deleteRole(Long id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found with id: " + id));

        if (employeeRepository.existsByRoleId(id)) {
            throw new IllegalArgumentException("Cannot delete role '" + role.getName() + "' because it is assigned to employees");
        }

        roleRepository.delete(role);
    }

    private RoleDTO mapToDTO(Role role) {
        long employeeCount = employeeRepository.countByRoleId(role.getId());
        return RoleDTO.builder()
                .id(role.getId())
                .name(role.getName())
                .description(role.getDescription())
                .baseSalary(role.getBaseSalary())
                .employeeCount(employeeCount)
                .build();
    }
}
