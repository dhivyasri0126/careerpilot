-- CareerPilot Flyway Migration V5: Learning Resources & Topic Progress

-- 1. Topic Categories Table
CREATE TABLE topic_categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon_name VARCHAR(50),
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_topic_categories_slug ON topic_categories(slug);

-- 2. Topics Table
CREATE TABLE topics (
    id BIGSERIAL PRIMARY KEY,
    category_id BIGINT NOT NULL REFERENCES topic_categories(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) NOT NULL UNIQUE,
    description TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_topics_category ON topics(category_id);
CREATE INDEX idx_topics_slug ON topics(slug);

-- 3. Learning Resources Table (internal links + curated external links)
CREATE TABLE learning_resources (
    id BIGSERIAL PRIMARY KEY,
    topic_id BIGINT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    resource_type VARCHAR(50) NOT NULL DEFAULT 'LINK', -- LINK, PDF, VIDEO, NOTE
    url VARCHAR(1000),
    is_external BOOLEAN NOT NULL DEFAULT TRUE,
    source_name VARCHAR(100),  -- e.g. "GeeksforGeeks", "Programiz", "IndiaBIX"
    description TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_learning_resources_topic ON learning_resources(topic_id);

-- 4. Student Topic Progress Table
CREATE TABLE student_topic_progress (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    topic_id BIGINT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL DEFAULT 'NOT_STARTED', -- NOT_STARTED, IN_PROGRESS, COMPLETED
    last_studied_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_student_topic UNIQUE(student_id, topic_id)
);

CREATE INDEX idx_student_topic_progress_student ON student_topic_progress(student_id);
CREATE INDEX idx_student_topic_progress_topic ON student_topic_progress(topic_id);

-- ============================================================
-- SEED DATA: Topic Categories
-- ============================================================
INSERT INTO topic_categories (name, slug, description, icon_name, display_order) VALUES
('Data Structures & Algorithms', 'dsa', 'Master the core data structures and algorithm patterns used in technical interviews', 'Code2', 1),
('Aptitude Practice', 'aptitude', 'Quantitative aptitude, logical reasoning, and verbal ability for placement exams', 'Brain', 2),
('Verbal Ability', 'verbal', 'Grammar, vocabulary, reading comprehension, and sentence correction for campus placements', 'BookOpen', 3);

-- ============================================================
-- SEED DATA: DSA Topics
-- ============================================================
INSERT INTO topics (category_id, name, slug, description, display_order)
SELECT c.id, t.name, t.slug, t.description, t.display_order
FROM topic_categories c
CROSS JOIN (VALUES
    ('Arrays', 'arrays', 'Linear data structures with contiguous memory allocation. Master traversal, two-pointer, and sliding window techniques.', 1),
    ('Strings', 'strings', 'Character sequence manipulation, pattern matching, and string-based algorithms.', 2),
    ('Linked Lists', 'linked-lists', 'Singly and doubly linked lists, fast/slow pointer technique, and reversal patterns.', 3),
    ('Stacks', 'stacks', 'LIFO structures for expression evaluation, parenthesis matching, and monotonic stack problems.', 4),
    ('Queues', 'queues', 'FIFO structures including deques, circular queues, and BFS-based problems.', 5),
    ('Hashing', 'hashing', 'Hash maps and hash sets for O(1) lookups, frequency counting, and grouping problems.', 6),
    ('Trees', 'trees', 'Binary trees, DFS/BFS traversal, level-order, and recursive tree problems.', 7),
    ('Binary Search Trees', 'binary-search-trees', 'BST insertion, deletion, search, and in-order traversal properties.', 8),
    ('Heaps', 'heaps', 'Min/Max heaps, priority queues, and top-K element problems.', 9),
    ('Graphs', 'graphs', 'DFS, BFS, topological sort, union-find, Dijkstra, and shortest path algorithms.', 10),
    ('Sorting Algorithms', 'sorting', 'Merge sort, quick sort, counting sort, and their time/space complexities.', 11),
    ('Searching Algorithms', 'searching', 'Binary search on sorted arrays, rotated arrays, and answer space problems.', 12),
    ('Recursion', 'recursion', 'Recursive thinking, call stack understanding, and divide-and-conquer patterns.', 13),
    ('Backtracking', 'backtracking', 'Constraint satisfaction: N-Queens, Sudoku, permutations, and combinations.', 14),
    ('Greedy Algorithms', 'greedy', 'Locally optimal choices leading to globally optimal solutions.', 15),
    ('Dynamic Programming', 'dynamic-programming', '1D and 2D DP, memoization vs tabulation, and classic DP problems.', 16)
) AS t(name, slug, description, display_order)
WHERE c.slug = 'dsa';

-- ============================================================
-- SEED DATA: Aptitude Topics
-- ============================================================
INSERT INTO topics (category_id, name, slug, description, display_order)
SELECT c.id, t.name, t.slug, t.description, t.display_order
FROM topic_categories c
CROSS JOIN (VALUES
    ('Percentages', 'percentages', 'Percentage calculations, increase/decrease, and application problems.', 1),
    ('Profit and Loss', 'profit-and-loss', 'Cost price, selling price, markup, discount, and profit percentage.', 2),
    ('Ratio and Proportion', 'ratio-and-proportion', 'Ratios, proportions, and compound proportion problems.', 3),
    ('Averages', 'averages', 'Simple averages, weighted averages, and average-based word problems.', 4),
    ('Time and Work', 'time-and-work', 'Work rate, pipe and cistern, and collaborative work problems.', 5),
    ('Time, Speed and Distance', 'time-speed-distance', 'Relative speed, trains, boats, and circular motion problems.', 6),
    ('Simple and Compound Interest', 'simple-compound-interest', 'SI, CI formulas and their application in banking problems.', 7),
    ('Probability', 'probability', 'Basic probability, conditional probability, and combinatorics-based problems.', 8),
    ('Permutations and Combinations', 'permutations-combinations', 'Counting arrangements and selections with and without repetition.', 9),
    ('Number Systems', 'number-systems', 'Divisibility, HCF, LCM, remainders, and digit-based problems.', 10),
    ('Mixtures and Alligation', 'mixtures-alligation', 'Alligation rule, mixture problems, and concentration-based questions.', 11),
    ('Number Series', 'number-series', 'Arithmetic, geometric, and pattern-based number sequences.', 12),
    ('Coding and Decoding', 'coding-decoding', 'Letter and number substitution, pattern-based encoding problems.', 13),
    ('Blood Relations', 'blood-relations', 'Family tree analysis and relationship deduction problems.', 14),
    ('Directions', 'directions', 'Compass directions, distance calculation, and turning problems.', 15),
    ('Syllogisms', 'syllogisms', 'Deductive reasoning using Venn diagrams and logical statements.', 16),
    ('Seating Arrangements', 'seating-arrangements', 'Linear and circular seating arrangement puzzles.', 17),
    ('Puzzles', 'puzzles', 'Complex logical puzzles combining multiple constraint types.', 18),
    ('Analogies', 'analogies', 'Identifying relationships between pairs of words or figures.', 19),
    ('Logical Deduction', 'logical-deduction', 'Statement and conclusion, course of action, and cause-effect reasoning.', 20)
) AS t(name, slug, description, display_order)
WHERE c.slug = 'aptitude';

-- ============================================================
-- SEED DATA: Verbal Ability Topics
-- ============================================================
INSERT INTO topics (category_id, name, slug, description, display_order)
SELECT c.id, t.name, t.slug, t.description, t.display_order
FROM topic_categories c
CROSS JOIN (VALUES
    ('Grammar', 'grammar', 'Parts of speech, tenses, active/passive voice, and reported speech.', 1),
    ('Vocabulary', 'vocabulary', 'Word meanings, contextual usage, and building an exam-ready word bank.', 2),
    ('Synonyms and Antonyms', 'synonyms-antonyms', 'Identifying words with similar or opposite meanings.', 3),
    ('Reading Comprehension', 'reading-comprehension', 'Passage analysis, main idea identification, and inference questions.', 4),
    ('Sentence Correction', 'sentence-correction', 'Identifying and fixing grammatical errors in sentences.', 5),
    ('Para Jumbles', 'para-jumbles', 'Rearranging scrambled sentences to form a coherent paragraph.', 6)
) AS t(name, slug, description, display_order)
WHERE c.slug = 'verbal';

-- ============================================================
-- SEED DATA: External Learning Resources
-- ============================================================

-- DSA: Arrays
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Array Data Structure', 'https://www.geeksforgeeks.org/array-data-structure/', 'GeeksforGeeks', 1),
    ('Arrays in DSA', 'https://www.programiz.com/dsa/array', 'Programiz', 2),
    ('LeetCode Array Problems', 'https://leetcode.com/tag/array/', 'LeetCode', 3)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'arrays';

-- DSA: Strings
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('String Data Structure', 'https://www.geeksforgeeks.org/string-data-structure/', 'GeeksforGeeks', 1),
    ('Strings in DSA', 'https://www.programiz.com/dsa/string', 'Programiz', 2),
    ('LeetCode String Problems', 'https://leetcode.com/tag/string/', 'LeetCode', 3)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'strings';

-- DSA: Linked Lists
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Linked List Data Structure', 'https://www.geeksforgeeks.org/data-structures/linked-list/', 'GeeksforGeeks', 1),
    ('Linked Lists in DSA', 'https://www.programiz.com/dsa/linked-list', 'Programiz', 2),
    ('LeetCode Linked List Problems', 'https://leetcode.com/tag/linked-list/', 'LeetCode', 3)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'linked-lists';

-- DSA: Stacks
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Stack Data Structure', 'https://www.geeksforgeeks.org/stack-data-structure/', 'GeeksforGeeks', 1),
    ('Stack in DSA', 'https://www.programiz.com/dsa/stack', 'Programiz', 2),
    ('LeetCode Stack Problems', 'https://leetcode.com/tag/stack/', 'LeetCode', 3)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'stacks';

-- DSA: Queues
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Queue Data Structure', 'https://www.geeksforgeeks.org/queue-data-structure/', 'GeeksforGeeks', 1),
    ('Queue in DSA', 'https://www.programiz.com/dsa/queue', 'Programiz', 2),
    ('LeetCode Queue Problems', 'https://leetcode.com/tag/queue/', 'LeetCode', 3)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'queues';

-- DSA: Hashing
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Hashing Data Structure', 'https://www.geeksforgeeks.org/hashing-data-structure/', 'GeeksforGeeks', 1),
    ('Hash Table in DSA', 'https://www.programiz.com/dsa/hash-table', 'Programiz', 2),
    ('LeetCode Hash Table Problems', 'https://leetcode.com/tag/hash-table/', 'LeetCode', 3)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'hashing';

-- DSA: Trees
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Tree Data Structure', 'https://www.geeksforgeeks.org/tree-data-structure/', 'GeeksforGeeks', 1),
    ('Trees in DSA', 'https://www.programiz.com/dsa/trees', 'Programiz', 2),
    ('LeetCode Tree Problems', 'https://leetcode.com/tag/tree/', 'LeetCode', 3)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'trees';

-- DSA: BST
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Binary Search Tree', 'https://www.geeksforgeeks.org/binary-search-tree-data-structure/', 'GeeksforGeeks', 1),
    ('BST in DSA', 'https://www.programiz.com/dsa/binary-search-tree', 'Programiz', 2)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'binary-search-trees';

-- DSA: Heaps
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Heap Data Structure', 'https://www.geeksforgeeks.org/heap-data-structure/', 'GeeksforGeeks', 1),
    ('Heap in DSA', 'https://www.programiz.com/dsa/heap-data-structure', 'Programiz', 2),
    ('LeetCode Heap Problems', 'https://leetcode.com/tag/heap-priority-queue/', 'LeetCode', 3)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'heaps';

-- DSA: Graphs
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Graph Data Structure and Algorithms', 'https://www.geeksforgeeks.org/graph-data-structure-and-algorithms/', 'GeeksforGeeks', 1),
    ('Graph DSA', 'https://www.programiz.com/dsa/graph', 'Programiz', 2),
    ('LeetCode Graph Problems', 'https://leetcode.com/tag/graph/', 'LeetCode', 3)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'graphs';

-- DSA: Sorting
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Sorting Algorithms', 'https://www.geeksforgeeks.org/sorting-algorithms/', 'GeeksforGeeks', 1),
    ('Sorting in DSA', 'https://www.programiz.com/dsa/sorting-algorithm', 'Programiz', 2)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'sorting';

-- DSA: Searching
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Binary Search', 'https://www.geeksforgeeks.org/binary-search/', 'GeeksforGeeks', 1),
    ('Binary Search in DSA', 'https://www.programiz.com/dsa/binary-search', 'Programiz', 2),
    ('LeetCode Binary Search Problems', 'https://leetcode.com/tag/binary-search/', 'LeetCode', 3)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'searching';

-- DSA: Recursion
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Recursion in Programming', 'https://www.geeksforgeeks.org/recursion/', 'GeeksforGeeks', 1),
    ('Recursion in DSA', 'https://www.programiz.com/dsa/recursion', 'Programiz', 2)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'recursion';

-- DSA: Backtracking
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Backtracking Algorithms', 'https://www.geeksforgeeks.org/backtracking-algorithms/', 'GeeksforGeeks', 1),
    ('Backtracking in DSA', 'https://www.programiz.com/dsa/backtracking-algorithm', 'Programiz', 2),
    ('LeetCode Backtracking Problems', 'https://leetcode.com/tag/backtracking/', 'LeetCode', 3)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'backtracking';

-- DSA: Greedy
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Greedy Algorithms', 'https://www.geeksforgeeks.org/greedy-algorithms/', 'GeeksforGeeks', 1),
    ('Greedy Algorithm', 'https://www.programiz.com/dsa/greedy-algorithm', 'Programiz', 2),
    ('LeetCode Greedy Problems', 'https://leetcode.com/tag/greedy/', 'LeetCode', 3)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'greedy';

-- DSA: Dynamic Programming
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, lr.title, 'LINK', lr.url, TRUE, lr.source, lr.display_order
FROM topics t
CROSS JOIN (VALUES
    ('Dynamic Programming', 'https://www.geeksforgeeks.org/dynamic-programming/', 'GeeksforGeeks', 1),
    ('Dynamic Programming in DSA', 'https://www.programiz.com/dsa/dynamic-programming', 'Programiz', 2),
    ('LeetCode DP Problems', 'https://leetcode.com/tag/dynamic-programming/', 'LeetCode', 3)
) AS lr(title, url, source, display_order)
WHERE t.slug = 'dynamic-programming';

-- Aptitude: Quantitative topics
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, 'Quantitative Aptitude Questions', 'LINK', 'https://www.indiabix.com/aptitude/questions-and-answers/', TRUE, 'IndiaBIX', 1
FROM topics t WHERE t.slug IN ('percentages','profit-and-loss','ratio-and-proportion','averages','time-and-work','time-speed-distance','simple-compound-interest','probability','permutations-combinations','number-systems','mixtures-alligation');

INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, 'Aptitude on GeeksforGeeks', 'LINK', 'https://www.geeksforgeeks.org/quantitative-aptitude/', TRUE, 'GeeksforGeeks', 2
FROM topics t WHERE t.slug IN ('percentages','profit-and-loss','ratio-and-proportion','averages','time-and-work','time-speed-distance','simple-compound-interest','probability','permutations-combinations','number-systems','mixtures-alligation');

-- Aptitude: Logical Reasoning topics
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, 'Logical Reasoning Questions', 'LINK', 'https://www.indiabix.com/logical-reasoning/questions-and-answers/', TRUE, 'IndiaBIX', 1
FROM topics t WHERE t.slug IN ('number-series','coding-decoding','blood-relations','directions','syllogisms','seating-arrangements','puzzles','analogies','logical-deduction');

INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, 'Logical Reasoning on GeeksforGeeks', 'LINK', 'https://www.geeksforgeeks.org/logical-reasoning/', TRUE, 'GeeksforGeeks', 2
FROM topics t WHERE t.slug IN ('number-series','coding-decoding','blood-relations','directions','syllogisms','seating-arrangements','puzzles','analogies','logical-deduction');

-- Verbal Ability topics
INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, 'Verbal Ability Questions', 'LINK', 'https://www.indiabix.com/verbal-ability/questions-and-answers/', TRUE, 'IndiaBIX', 1
FROM topics t WHERE t.slug IN ('grammar','vocabulary','synonyms-antonyms','reading-comprehension','sentence-correction','para-jumbles');

INSERT INTO learning_resources (topic_id, title, resource_type, url, is_external, source_name, display_order)
SELECT t.id, 'Verbal Ability on GeeksforGeeks', 'LINK', 'https://www.geeksforgeeks.org/verbal-ability/', TRUE, 'GeeksforGeeks', 2
FROM topics t WHERE t.slug IN ('grammar','vocabulary','synonyms-antonyms','reading-comprehension','sentence-correction','para-jumbles');

-- Register new permissions
INSERT INTO permissions (name, description) VALUES
('LEARNING.TOPICS.READ', 'Browse learning resource categories and topics'),
('LEARNING.PROGRESS.MANAGE', 'Update personal topic learning progress')
ON CONFLICT (name) DO NOTHING;

-- Grant to STUDENT role
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'STUDENT'
  AND p.name IN ('LEARNING.TOPICS.READ', 'LEARNING.PROGRESS.MANAGE')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Grant to STAFF role (can view student progress)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'STAFF'
  AND p.name IN ('LEARNING.TOPICS.READ')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- Grant all to SUPER_ADMIN
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'SUPER_ADMIN'
ON CONFLICT (role_id, permission_id) DO NOTHING;
