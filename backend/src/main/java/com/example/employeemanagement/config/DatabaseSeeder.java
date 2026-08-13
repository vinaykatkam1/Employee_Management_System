package com.example.employeemanagement.config;

import com.example.employeemanagement.entity.Department;
import com.example.employeemanagement.entity.Employee;
import com.example.employeemanagement.entity.Role;
import com.example.employeemanagement.repository.DepartmentRepository;
import com.example.employeemanagement.repository.EmployeeRepository;
import com.example.employeemanagement.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DatabaseSeeder implements CommandLineRunner {

    private final DepartmentRepository departmentRepository;
    private final RoleRepository roleRepository;
    private final EmployeeRepository employeeRepository;

    @Override
    public void run(String... args) {
        if (departmentRepository.count() == 0 && roleRepository.count() == 0 && employeeRepository.count() == 0) {
            log.info("Database is empty. Seeding initial data...");

            // 1. Seed Departments
            Department engineering = Department.builder()
                    .name("Engineering")
                    .description("Software engineering and technology division")
                    .build();

            Department hr = Department.builder()
                    .name("Human Resources")
                    .description("Talent acquisition and employee relations")
                    .build();

            Department marketing = Department.builder()
                    .name("Marketing")
                    .description("Brand advertising and digital marketing")
                    .build();

            Department finance = Department.builder()
                    .name("Finance")
                    .description("Financial planning, accounting, and budgeting")
                    .build();

            departmentRepository.saveAll(List.of(engineering, hr, marketing, finance));

            // 2. Seed Roles
            Role softwareEngineer = Role.builder()
                    .name("Software Engineer")
                    .description("Develops and maintains code for client and server systems")
                    .baseSalary(85000.0)
                    .build();

            Role seniorDeveloper = Role.builder()
                    .name("Senior Developer")
                    .description("Leads engineering teams and designs system architecture")
                    .baseSalary(120000.0)
                    .build();

            Role hrSpecialist = Role.builder()
                    .name("HR Specialist")
                    .description("Coordinates employee onboarding, benefits, and support")
                    .baseSalary(65000.0)
                    .build();

            Role marketingManager = Role.builder()
                    .name("Marketing Manager")
                    .description("Oversees product campaigns and target market research")
                    .baseSalary(80000.0)
                    .build();

            Role financialAnalyst = Role.builder()
                    .name("Financial Analyst")
                    .description("Analyzes revenue models and cost reports")
                    .baseSalary(75000.0)
                    .build();

            roleRepository.saveAll(List.of(softwareEngineer, seniorDeveloper, hrSpecialist, marketingManager, financialAnalyst));

            // 3. Seed Employees
            Employee alice = Employee.builder()
                    .firstName("Alice")
                    .lastName("Smith")
                    .email("alice.smith@example.com")
                    .phoneNumber("555-0101")
                    .hireDate(LocalDate.of(2023, 3, 15))
                    .department(engineering)
                    .role(softwareEngineer)
                    .build();

            Employee bob = Employee.builder()
                    .firstName("Bob")
                    .lastName("Johnson")
                    .email("bob.johnson@example.com")
                    .phoneNumber("555-0102")
                    .hireDate(LocalDate.of(2022, 1, 10))
                    .department(engineering)
                    .role(seniorDeveloper)
                    .build();

            Employee charlie = Employee.builder()
                    .firstName("Charlie")
                    .lastName("Brown")
                    .email("charlie.brown@example.com")
                    .phoneNumber("555-0103")
                    .hireDate(LocalDate.of(2024, 5, 20))
                    .department(hr)
                    .role(hrSpecialist)
                    .build();

            Employee diana = Employee.builder()
                    .firstName("Diana")
                    .lastName("Prince")
                    .email("diana.prince@example.com")
                    .phoneNumber("555-0104")
                    .hireDate(LocalDate.of(2023, 8, 1))
                    .department(marketing)
                    .role(marketingManager)
                    .build();

            Employee evan = Employee.builder()
                    .firstName("Evan")
                    .lastName("Wright")
                    .email("evan.wright@example.com")
                    .phoneNumber("555-0105")
                    .hireDate(LocalDate.of(2024, 2, 11))
                    .department(finance)
                    .role(financialAnalyst)
                    .build();

            employeeRepository.saveAll(List.of(alice, bob, charlie, diana, evan));
            log.info("Database seeding completed successfully!");
        } else {
            log.info("Database already contains data. Seeding skipped.");
        }
    }
}
