package com.careerpilot.materials.dto;

import com.careerpilot.materials.entity.StudyMaterial;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Data
@Builder
public class StudyMaterialDto {
    private Long id;
    private String title;
    private String description;
    private String category;
    private String materialType;
    private List<String> tags;
    private String fileName;
    private String fileType;
    private Long fileSize;
    private boolean published;
    private Long uploadedById;
    private String uploadedByName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static StudyMaterialDto fromEntity(StudyMaterial m) {
        List<String> tagList = (m.getTags() == null || m.getTags().isBlank())
                ? Collections.emptyList()
                : Arrays.stream(m.getTags().split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .toList();

        return StudyMaterialDto.builder()
                .id(m.getId())
                .title(m.getTitle())
                .description(m.getDescription())
                .category(m.getCategory())
                .materialType(m.getMaterialType())
                .tags(tagList)
                .fileName(m.getFileName())
                .fileType(m.getFileType())
                .fileSize(m.getFileSize())
                .published(m.isPublished())
                .uploadedById(m.getUploadedBy().getId())
                .uploadedByName(m.getUploadedBy().getName())
                .createdAt(m.getCreatedAt())
                .updatedAt(m.getUpdatedAt())
                .build();
    }
}
