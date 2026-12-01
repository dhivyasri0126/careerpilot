package com.careerpilot.learning.repository;

import com.careerpilot.learning.entity.Topic;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface TopicRepository extends JpaRepository<Topic, Long> {

    @Query("""
            SELECT t
            FROM Topic t
            JOIN FETCH t.category
            ORDER BY t.category.displayOrder, t.displayOrder, t.name
            """)
    List<Topic> findAllWithCategoryInDisplayOrder();
}
