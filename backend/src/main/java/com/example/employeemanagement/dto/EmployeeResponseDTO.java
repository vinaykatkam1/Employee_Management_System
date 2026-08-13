package com.example.employeemanagement.dto;

import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmployeeResponseDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private LocalDate hireDate;
    
    private Long departmentId;
    private String departmentName;
    
    private Long roleId;
    private String roleName;
    private Double baseSalary;
}
