package com.careerpilot.learning.repository;

import com.careerpilot.learning.entity.LearningResource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface LearningResourceRepository extends JpaRepository<LearningResource, Long> {

    @Query("""
            SELECT r
            FROM LearningResource r
            JOIN FETCH r.topic t
            JOIN FETCH t.category c
            LEFT JOIN FETCH r.createdBy
            ORDER BY c.displayOrder, t.displayOrder, r.displayOrder, r.title
            """)
    List<LearningResource> findAllForCatalog();
}
