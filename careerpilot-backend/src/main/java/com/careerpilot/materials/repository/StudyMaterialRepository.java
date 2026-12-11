package com.careerpilot.materials.repository;

import com.careerpilot.materials.entity.StudyMaterial;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudyMaterialRepository extends JpaRepository<StudyMaterial, Long> {

    List<StudyMaterial> findAllByOrderByCreatedAtDesc();

    List<StudyMaterial> findByPublishedTrueOrUploadedBy_IdOrderByCreatedAtDesc(Long uploadedById);

    List<StudyMaterial> findByPublishedTrueOrderByCreatedAtDesc();

    @Query("""
            SELECT m FROM StudyMaterial m
            WHERE m.published = true
              AND (:category IS NULL OR :category = '' OR LOWER(m.category) = LOWER(:category))
              AND (:materialType IS NULL OR :materialType = '' OR LOWER(m.materialType) = LOWER(:materialType))
              AND (:q IS NULL OR :q = ''
                   OR LOWER(m.title) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(COALESCE(m.description, '')) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(COALESCE(m.tags, '')) LIKE LOWER(CONCAT('%', :q, '%')))
            ORDER BY m.createdAt DESC
            """)
    List<StudyMaterial> searchPublished(
            @Param("q") String q,
            @Param("category") String category,
            @Param("materialType") String materialType);
}
