package com.careerpilot.learning.service;

import com.careerpilot.auth.entity.User;
import com.careerpilot.auth.repository.UserRepository;
import com.careerpilot.learning.dto.*;
import com.careerpilot.learning.entity.LearningResource;
import com.careerpilot.learning.entity.Topic;
import com.careerpilot.learning.entity.TopicCategory;
import com.careerpilot.learning.repository.LearningResourceRepository;
import com.careerpilot.learning.repository.TopicCategoryRepository;
import com.careerpilot.learning.repository.TopicRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LearningResourceService {

    private final TopicCategoryRepository categoryRepository;
    private final TopicRepository topicRepository;
    private final LearningResourceRepository resourceRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public LearningCatalogDto getCatalog() {
        List<Topic> topics = topicRepository.findAllWithCategoryInDisplayOrder();
        List<LearningResource> resources = resourceRepository.findAllForCatalog();
        Map<Long, List<LearningResourceDto>> resourcesByTopic = resources.stream()
                .map(this::toDto)
                .collect(Collectors.groupingBy(LearningResourceDto::topicId));

        Map<Long, List<LearningTopicDto>> topicsByCategory = new java.util.LinkedHashMap<>();
        for (Topic topic : topics) {
            LearningTopicDto topicDto = new LearningTopicDto(
                    topic.getId(),
                    topic.getName(),
                    topic.getSlug(),
                    topic.getDescription(),
                    resourcesByTopic.getOrDefault(topic.getId(), List.of())
            );
            topicsByCategory.computeIfAbsent(topic.getCategory().getId(), ignored -> new ArrayList<>())
                    .add(topicDto);
        }

        List<LearningCategoryDto> categories = categoryRepository.findAllByOrderByDisplayOrderAscNameAsc()
                .stream()
                .map(category -> toCategoryDto(category, topicsByCategory.getOrDefault(category.getId(), List.of())))
                .toList();

        return new LearningCatalogDto(categories);
    }

    @Transactional
    public LearningResourceDto create(Long userId, LearningResourceRequest request) {
        User creator = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user was not found"));
        Topic topic = findTopic(request.topicId());
        LearningResource resource = new LearningResource();
        resource.setTopic(topic);
        resource.setCreatedBy(creator);
        applyRequest(resource, request);
        return toDto(resourceRepository.save(resource));
    }

    @Transactional
    public LearningResourceDto update(Long currentUserId, boolean isSuperAdmin, Long resourceId, LearningResourceRequest request) {
        LearningResource resource = findResource(resourceId);
        requireManagementAccess(resource, currentUserId, isSuperAdmin);
        resource.setTopic(findTopic(request.topicId()));
        applyRequest(resource, request);
        return toDto(resourceRepository.save(resource));
    }

    @Transactional
    public void delete(Long currentUserId, boolean isSuperAdmin, Long resourceId) {
        LearningResource resource = findResource(resourceId);
        requireManagementAccess(resource, currentUserId, isSuperAdmin);
        resourceRepository.delete(resource);
    }

    private void applyRequest(LearningResource resource, LearningResourceRequest request) {
        validateHttpsUrl(request.url());
        resource.setTitle(request.title().trim());
        resource.setResourceType(request.resourceType().trim().toUpperCase());
        resource.setUrl(request.url().trim());
        resource.setExternal(true);
        resource.setSourceName(request.sourceName().trim());
        resource.setDescription(request.description() == null || request.description().isBlank()
                ? null
                : request.description().trim());
        if (resource.getDisplayOrder() == null) {
            resource.setDisplayOrder(0);
        }
    }

    private void validateHttpsUrl(String value) {
        try {
            URI uri = new URI(value.trim());
            if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost() == null || uri.getUserInfo() != null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use a valid HTTPS URL without embedded credentials");
            }
        } catch (URISyntaxException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid source URL", ex);
        }
    }

    private Topic findTopic(Long topicId) {
        return topicRepository.findById(topicId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Topic was not found"));
    }

    private LearningResource findResource(Long resourceId) {
        return resourceRepository.findById(resourceId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Learning resource was not found"));
    }

    private void requireManagementAccess(LearningResource resource, Long currentUserId, boolean isSuperAdmin) {
        if (isSuperAdmin) {
            return;
        }
        if (resource.getCreatedBy() == null || !resource.getCreatedBy().getId().equals(currentUserId)) {
            throw new AccessDeniedException("You can only manage learning links you created");
        }
    }

    private LearningCategoryDto toCategoryDto(TopicCategory category, List<LearningTopicDto> topics) {
        return new LearningCategoryDto(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                category.getIconName(),
                topics
        );
    }

    private LearningResourceDto toDto(LearningResource resource) {
        return new LearningResourceDto(
                resource.getId(),
                resource.getTopic().getId(),
                resource.getTopic().getName(),
                resource.getTopic().getCategory().getName(),
                resource.getTitle(),
                resource.getResourceType(),
                resource.getUrl(),
                resource.isExternal(),
                resource.getSourceName(),
                resource.getDescription(),
                resource.getCreatedBy() == null ? null : resource.getCreatedBy().getId(),
                resource.getCreatedAt()
        );
    }
}
