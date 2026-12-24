package com.careerpilot.notification.repository;

import com.careerpilot.notification.entity.EmailTemplate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmailTemplateRepository extends JpaRepository<EmailTemplate, Long> {
    Optional<EmailTemplate> findByCode(String code);
    List<EmailTemplate> findAllByOrderByCodeAsc();
}
