package com.careerpilot.learning.entity;

import com.careerpilot.auth.entity.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(name = "learning_resources")
@Getter
@Setter
@NoArgsConstructor
public class LearningResource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "topic_id", nullable = false)
    private Topic topic;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(name = "resource_type", nullable = false, length = 50)
    private String resourceType;

    @Column(length = 1000)
    private String url;

    @Column(name = "is_external", nullable = false)
    private boolean external;

    @Column(name = "source_name", length = 100)
    private String sourceName;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder;

<<<<<<< HEAD
=======
    @Column(length = 120)
    private String subject;

    @Column(nullable = false, length = 30)
    private String difficulty = "BEGINNER";

    @Column(name = "skill_tag", length = 120)
    private String skillTag;

    @Column(name = "stored_file_key", length = 500)
    private String storedFileKey;

    @Column(name = "original_filename", length = 255)
    private String originalFilename;

    @Column(name = "content_type", length = 120)
    private String contentType;

    @Column(name = "file_size_bytes")
    private Long fileSizeBytes;

>>>>>>> divya/main
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_user_id")
    private User createdBy;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
