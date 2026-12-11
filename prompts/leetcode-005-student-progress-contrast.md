# LeetCode-005: Student Progress Contrast

**Task ID:** `LEETCODE-005`  
**Phase:** Student Progress  
**Target areas:** Student LeetCode progress metric and note surfaces

## Goal

Make LeetCode progress values, labels, and mentor notes readable in the student page.

## Implementation steps

1. Inspect the metric and note surface tokens against their foreground colors.
2. Replace any dark sidebar surface used behind dark body text with a suitable light semantic surface.
3. Keep difficulty-specific status colors and shared design tokens intact.
4. Validate the frontend build and lint.

## Definition of done

- Progress card labels and values have readable contrast.
- Mentor evaluation notes use a light surface with readable foreground text.
- No unrelated UI changes are introduced.
- Frontend build and lint pass.
