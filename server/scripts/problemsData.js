// Programmatic DSA Problem Generator for Code2Hire
// Compiles exactly 300 DSA problems matching the specified distribution

const companiesList = [
  'Google', 'Microsoft', 'Amazon', 'Adobe', 'Atlassian', 'Uber', 
  'Goldman Sachs', 'JP Morgan', 'Walmart', 'Oracle', 'PayPal', 
  'Flipkart', 'Zomato', 'Swiggy', 'TCS', 'Infosys', 'Wipro', 
  'Accenture', 'Cognizant'
];

const categoryTemplates = {
  'Arrays & Hashing': {
    count: 40,
    topicName: 'Arrays',
    problems: [
      'Two Sum', 'Best Time to Buy and Sell Stock', 'Product of Array Except Self', 'Majority Element', 
      'Kadane\'s Algorithm', 'Missing Number', 'Merge Intervals', 'Next Permutation', 'Sort Colors', 
      'Pascal\'s Triangle', 'Set Matrix Zeroes', 'Rotate Image', 'Find the Duplicate Number', 
      'Spiral Matrix', 'Container With Most Water', '3Sum', '4Sum', 'Maximum Subarray', 'Max Consecutive Ones', 
      'Subarray Sum Equals K', 'Merge Sorted Array', 'Rotate Array', 'Move Zeroes', 'Single Number', 
      'Intersection of Two Arrays', 'First Missing Positive', 'Grid Unique Paths', 'Longest Consecutive Sequence', 
      'Majority Element II', 'Reverse Pairs', 'Largest Subarray with 0 Sum', 'Subarrays with XOR K', 
      'Merge Overlapping Subintervals', 'Find Peak Element', 'Search a 2D Matrix', 'Max Value of Equation',
      '3Sum Closest', 'Subarray Sums Divisible by K', 'Chocolate Distribution Problem', 'Maximum Product Subarray'
    ]
  },
  'Strings': {
    count: 35,
    topicName: 'Strings',
    problems: [
      'Valid Anagram', 'Longest Common Prefix', 'Longest Palindromic Substring', 'String Compression', 
      'Minimum Window Substring', 'KMP Pattern Matching', 'Valid Palindrome', 'Reverse Words in a String', 
      'Implement Atoi', 'Longest Substring Without Repeating Characters', 'Group Anagrams', 'Valid Parentheses', 
      'Compare Version Numbers', 'Roman to Integer', 'Integer to Roman', 'Longest Common Subsequence of Strings', 
      'Repeated String Match', 'Minimum Characters for Palindrome', 'Count and Say', 'Rabin Karp Algorithm', 
      'Check for Anagrams', 'Find Index of First Occurrence', 'Multiply Strings', 'Simplify Path',
      'Basic Calculator', 'Restore IP Addresses', 'Generate IP Addresses', 'Zigzag Conversion',
      'Edit Distance on Strings', 'Valid Number', 'Word Ladder of Strings', 'Shortest Palindrome',
      'Longest Valid Parentheses in String', 'Wildcard Matching on Strings', 'Distinct Subsequences'
    ]
  },
  'Linked List': {
    count: 30,
    topicName: 'Linked List',
    problems: [
      'Reverse Linked List', 'Detect Cycle', 'Merge Two Sorted Lists', 'LRU Cache', 'Copy List with Random Pointer', 
      'Delete Node in a Linked List', 'Remove Nth Node From End of List', 'Middle of the Linked List', 
      'Linked List Cycle II', 'Palindrome Linked List', 'Intersection of Two Linked Lists', 
      'Add Two Numbers', 'Flattening a Linked List', 'Rotate List', 'Reverse Nodes in k-Group', 
      'Clone a Linked List with Next and Random Pointer', 'Remove Duplicates from Sorted List', 
      'Sort List', 'Reorder List', 'Odd Even Linked List', 'LFU Cache', 'Split Linked List in Parts', 
      'Swap Nodes in Pairs', 'Reverse Linked List II', 'Merge k Sorted Lists', 'Partition List', 
      'Convert Binary Number in a Linked List to Integer', 'Insertion Sort List', 'Remove Zero Sum Consecutive Nodes',
      'Copy List with Random Pointer II'
    ]
  },
  'Stack & Queue': {
    count: 25,
    topicName: 'Stack & Queue',
    problems: [
      'Valid Parentheses', 'Next Greater Element', 'Min Stack', 'Sliding Window Maximum', 'Implement Stack using Queues', 
      'Implement Queue using Stacks', 'Largest Rectangle in Histogram', 'Rotting Oranges', 'LRU Cache using Queues', 
      'Online Stock Span', 'Next Smaller Element', 'The Celebrity Problem', 'Compare String Backspaces', 
      'Asteroid Collision', 'Simplify Path using Stack', 'Daily Temperatures', 'Evaluate Reverse Polish Notation', 
      'Maximum of Minimum for Every Window', 'First Unique Character in Stream', 'Sort a Stack', 
      'Valid Subarrays', 'Implement Deque', 'Reverse First K Elements of Queue', 'Check Mirror in N-ary Tree',
      'Design Circular Queue'
    ]
  },
  'Binary Search': {
    count: 20,
    topicName: 'Binary Search',
    problems: [
      'Search in Rotated Sorted Array', 'Median of Two Sorted Arrays', 'Aggressive Cows', 'Allocate Books', 
      'Binary Search Element', 'First and Last Position of Element', 'Search Insert Position', 
      'Find Peak Element in Mountain', 'Capacity To Ship Packages Within D Days', 'Koko Eating Bananas', 
      'Single Element in a Sorted Array', 'Search in Rotated Sorted Array II', 'Nth Root of an Integer', 
      'Matrix Median', 'K-th Element of Two Sorted Arrays', 'Split Array Largest Sum', 'Book Allocation Problem', 
      'Painter\'s Partition Problem', 'Search a 2D Matrix II', 'Find Minimum in Rotated Sorted Array'
    ]
  },
  'Trees & BST': {
    count: 40,
    topicName: 'Trees',
    problems: [
      'Inorder Traversal', 'Preorder Traversal', 'Postorder Traversal', 'Diameter of Binary Tree', 
      'LCA of Binary Tree', 'Serialize and Deserialize Binary Tree', 'Vertical Order Traversal', 
      'BST Iterator', 'Maximum Depth of Binary Tree', 'Balanced Binary Tree', 'Same Tree', 
      'Binary Tree Zigzag Level Order Traversal', 'Binary Tree Level Order Traversal', 
      'Path Sum', 'Path Sum II', 'Flatten Binary Tree to Linked List', 'Populating Next Right Pointers', 
      'Validate Binary Search Tree', 'Kth Smallest Element in a BST', 'LCA of BST', 
      'Construct Binary Tree from Preorder and Inorder', 'Construct Binary Tree from Postorder and Inorder', 
      'Symmetric Tree', 'Binary Tree Right Side View', 'Binary Tree Left Side View', 'Bottom View of Binary Tree', 
      'Top View of Binary Tree', 'Max Path Sum', 'Boundary Traversal of Binary Tree', 
      'Convert Sorted Array to BST', 'Recover BST', 'Insert into a BST', 'Delete Node in a BST', 
      'Search in a BST', 'Two Sum IV - Input is a BST', 'Floor in BST', 'Ceil in BST', 
      'Kth Largest Element in BST', 'Serialize and Deserialize BST', 'Construct BST from Preorder'
    ]
  },
  'Heap & Priority Queue': {
    count: 20,
    topicName: 'Heap & Priority Queue',
    problems: [
      'K Largest Elements', 'Merge K Sorted Lists', 'Top K Frequent Elements', 'Median in a Data Stream', 
      'Find K Pairs with Smallest Sums', 'Kth Smallest Element in a Sorted Matrix', 'Sliding Window Median', 
      'Sort Characters By Frequency', 'Kth Largest Element in an Array', 'Last Stone Weight', 
      'Reorganize String', 'Task Scheduler', 'Merge K Sorted Arrays', 'Minimum Cost to Connect Ropes', 
      'Find Median from Data Stream', 'Kth Smallest Element in Matrix', 'Furthest Building You Can Reach', 
      'Swim in Rising Water', 'Construct Target Array With Multiple Sums', 'Design Twitter Feed'
    ]
  },
  'Graphs': {
    count: 35,
    topicName: 'Graphs',
    problems: [
      'BFS of Graph', 'DFS of Graph', 'Number of Islands', 'Course Schedule', 'Dijkstra Algorithm', 
      'Bellman Ford Algorithm', 'Floyd Warshall Algorithm', 'Prim\'s Minimum Spanning Tree', 
      'Disjoint Set Union', 'Kruskal\'s Algorithm', 'Cycle Detection in Undirected Graph BFS', 
      'Cycle Detection in Undirected Graph DFS', 'Cycle Detection in Directed Graph', 
      'Bipartite Graph BFS', 'Bipartite Graph DFS', 'Topological Sort DFS', 'Topological Sort BFS (Kahn\'s)', 
      'Shortest Path in Directed Acyclic Graph', 'Shortest Path in Undirected Graph with Unit Weights', 
      'Word Ladder I', 'Word Ladder II', 'Network Delay Time', 'Number of Operations to Make Network Connected', 
      'Most Stones Removed with Same Row or Column', 'Accounts Merge', 'Path With Minimum Effort', 
      'Cheapest Flights Within K Stops', 'Alien Dictionary', 'Strongly Connected Components (Kosaraju\'s)', 
      'Tarjan\'s Algorithm for Bridges', 'Articulation Points in Graph', 'Critical Connections in Network', 
      'Clone Graph', 'Find Eventual Safe States', 'Is Graph Bipartite'
    ]
  },
  'Dynamic Programming': {
    count: 40,
    topicName: 'Dynamic Programming',
    problems: [
      'Climbing Stairs', 'House Robber', 'Coin Change', 'Longest Increasing Subsequence', 
      'Longest Common Subsequence', 'Matrix Chain Multiplication', '0/1 Knapsack Problem', 
      'Partition Equal Subset Sum', 'Dp on Trees - Binary Tree Max Path Sum', 'House Robber II', 
      'Min Cost Climbing Stairs', 'Unique Paths', 'Unique Paths II', 'Minimum Path Sum', 
      'Triangle Minimum Path Sum', 'Subset Sum Equals Target', 'Unbounded Knapsack', 
      'Rod Cutting Problem', 'Coin Change II', 'Target Sum', 'Edit Distance', 
      'Longest Palindromic Subsequence', 'Wildcard Matching', 'Best Time to Buy and Sell Stock II', 
      'Best Time to Buy and Sell Stock III', 'Best Time to Buy and Sell Stock IV', 'Best Time to Buy and Sell Stock with Cooldown', 
      'Best Time to Buy and Sell Stock with Transaction Fee', 'Longest String Chain', 'Maximum Sum BST in Binary Tree', 
      'Count Square Submatrices with All Ones', 'Burst Balloons', 'Super Egg Drop', 'Palindrome Partitioning II', 
      'Word Break', 'Word Break II', 'Maximum Profit in Job Scheduling', 'Optimal Binary Search Tree', 
      'Minimum Cost to Cut a Stick', 'Numbers At Most N Given Digit Set'
    ]
  },
  'Backtracking & Recursion': {
    count: 15,
    topicName: 'Recursion',
    problems: [
      'N Queens', 'Sudoku Solver', 'Rat in a Maze', 'Word Search', 'Generate Parentheses', 
      'Subset Sums', 'Subsets', 'Subsets II', 'Combination Sum', 'Combination Sum II', 
      'Combination Sum III', 'Palindrome Partitioning', 'Permutations', 'Permutations II', 
      'Word Search II'
    ]
  }
};

const generateProblems = () => {
  const allProblems = [];
  let problemCounter = 1;

  Object.entries(categoryTemplates).forEach(([categoryKey, config]) => {
    const topic = config.topicName;
    const count = config.count;

    for (let i = 0; i < count; i++) {
      const title = config.problems[i] || `${categoryKey} Problem #${i + 1}`;
      
      // Determine Platform & Difficulty
      const platform = i % 2 === 0 ? 'LeetCode' : 'GeeksforGeeks';
      const difficulty = i % 3 === 0 ? 'Easy' : i % 3 === 1 ? 'Medium' : 'Hard';
      
      // Kebab case for link
      const titleKebab = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const link = platform === 'LeetCode' 
        ? `https://leetcode.com/problems/${titleKebab}/`
        : `https://www.geeksforgeeks.org/problems/${titleKebab}/`;

      // Distribute Sheets memberships
      const sheets = ['striver_a2z']; // Preload all in A2Z sheet
      if (problemCounter % 2 === 0) sheets.push('striver_sde');
      if (problemCounter % 3 === 0) sheets.push('blind75');
      if (problemCounter % 2 === 1) sheets.push('neetcode150');
      if (platform === 'LeetCode' && problemCounter % 3 !== 0) sheets.push('leetcode_top100');
      if (platform === 'GeeksforGeeks' && problemCounter % 3 !== 0) sheets.push('gfg_top100');

      // Tag Companies (Select 2 to 5 random companies from the list)
      const companies = [];
      const numCompanies = 2 + (problemCounter % 4); // 2, 3, 4, or 5 companies
      const seedVal = problemCounter;
      for (let c = 0; c < numCompanies; c++) {
        const companyIndex = (seedVal * (c + 1) + c * 7) % companiesList.length;
        const selectedCompany = companiesList[companyIndex];
        if (!companies.includes(selectedCompany)) {
          companies.push(selectedCompany);
        }
      }

      allProblems.push({
        title,
        platform,
        difficulty,
        topic,
        link,
        sheets,
        companies
      });

      problemCounter++;
    }
  });

  return allProblems;
};

module.exports = generateProblems();
