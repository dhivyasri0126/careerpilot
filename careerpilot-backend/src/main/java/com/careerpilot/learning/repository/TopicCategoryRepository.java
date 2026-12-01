package com.careerpilot.learning.repository;

import com.careerpilot.learning.entity.TopicCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TopicCategoryRepository extends JpaRepository<TopicCategory, Long> {
    List<TopicCategory> findAllByOrderByDisplayOrderAscNameAsc();
}
