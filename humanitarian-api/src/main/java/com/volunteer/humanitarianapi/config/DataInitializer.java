package com.volunteer.humanitarianapi.config;

import com.volunteer.humanitarianapi.models.Role;
import com.volunteer.humanitarianapi.models.Status;
import com.volunteer.humanitarianapi.models.User;
import com.volunteer.humanitarianapi.repositories.RoleRepository;
import com.volunteer.humanitarianapi.repositories.StatusRepository;
import com.volunteer.humanitarianapi.repositories.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Component
public class DataInitializer implements CommandLineRunner {

    private final StatusRepository statusRepository;
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(StatusRepository statusRepository,
                           RoleRepository roleRepository,
                           UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.statusRepository = statusRepository;
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {

        String[] correctStatuses = {
                "Новая заявка",      // ID 1
                "В обработке",       // ID 2
                "Сборка на складе",  // ID 3
                "Отгружено",         // ID 4
                "Доставлено"         // ID 5
        };

        for (int i = 0; i < correctStatuses.length; i++) {
            long id = i + 1;
            String correctName = correctStatuses[i];

            Status status = statusRepository.findById(id).orElse(new Status());
            status.setId(id);
            status.setName(correctName);
            statusRepository.save(status);
        }
        System.out.println("✅ Справочник статусов успешно синхронизирован с бизнес-логикой!");

        // 2. Инициализация базовых ролей
        if (roleRepository.count() == 0) {
            Role admin = new Role(); admin.setName("ADMIN");
            Role coordinator = new Role(); coordinator.setName("COORDINATOR");
            Role driver = new Role(); driver.setName("DRIVER");
            Role user = new Role(); user.setName("USER");

            roleRepository.saveAll(List.of(admin, coordinator, driver, user));
            System.out.println("✅ Базовые роли системы загружены!");
        }

        // 3. Создание базового администратора
        if (userRepository.findByUsername("admin").isEmpty()) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword(passwordEncoder.encode("admin"));
            admin.setFullName("Главный Администратор");
            admin.setIsActive(true);

            Optional<Role> adminRole = roleRepository.findByName("ADMIN");
            if (adminRole.isPresent()) {
                Set<Role> roles = new HashSet<>();
                roles.add(adminRole.get());
                admin.setRoles(roles);
            }

            userRepository.save(admin);
        }

        // 4. Обновление паролей тестовых пользователей
        List<String> testUsers = List.of("user", "driver", "coordinator");
        for (String testUsername : testUsers) {
            userRepository.findByUsername(testUsername).ifPresent(u -> {
                u.setPassword(passwordEncoder.encode("123456"));
                userRepository.save(u);
            });
        }

        System.out.println("\n========================================================================");
        System.out.println("СИСТЕМА ИНИЦИАЛИЗИРОВАНА И ГОТОВА К РАБОТЕ");
        System.out.println("ДАННЫЕ ТЕСТОВЫХ УЧЕТНЫХ ЗАПИСЕЙ ДЛЯ ВХОДА:");
        System.out.println("   1. АДМИНИСТРАТОР  -> Логин: admin       | Пароль: admin");
        System.out.println("   2. КООРДИНАТОР    -> Логин: coordinator | Пароль: 123456");
        System.out.println("   3. ВОДИТЕЛЬ       -> Логин: driver      | Пароль: 123456");
        System.out.println("   4. ПОЛЬЗОВАТЕЛЬ   -> Логин: user        | Пароль: 123456");
        System.out.println("========================================================================\n");
    }
}