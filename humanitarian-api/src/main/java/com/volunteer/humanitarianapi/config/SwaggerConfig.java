package com.volunteer.humanitarianapi.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.tags.Tag;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Система координации локального штаба (Humanitarian API)")
                        .version("1.0.0")
                        .description("Ядро системы координации гуманитарной помощи. Управление заявками, складской учет и автоматизация подбора водителей в рамках локальной сети."))

                // 1. Базовые настройки и инфраструктура
                .addTagsItem(new Tag().name("Авторизация"))
                .addTagsItem(new Tag().name("Справочники НКО"))
                .addTagsItem(new Tag().name("Склады и Запасы"))

                // 2. Ядро P2P-взаимодействия
                .addTagsItem(new Tag().name("Доска нужд (Заявки)"))
                .addTagsItem(new Tag().name("Логистика и Транспорт"))
                .addTagsItem(new Tag().name("Управление складом и отгрузкой"))

                // 3. Доставка
                .addTagsItem(new Tag().name("Пульт Водителя"))
                .addTagsItem(new Tag().name("Отчеты и Документы"))
                .addTagsItem(new Tag().name("Профили и Репутация"))

                // 4. Глобальный мониторинг и управление
                .addTagsItem(new Tag().name("Аналитика и Дашборды"))
                .addTagsItem(new Tag().name("Лента активности (Аудит)"))
                .addTagsItem(new Tag().name("Админка"))

                // Настройка JWT токена
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
                .components(new Components()
                        .addSecuritySchemes("bearerAuth",
                                new SecurityScheme()
                                        .name("bearerAuth")
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")));
    }
}