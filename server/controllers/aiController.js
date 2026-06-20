const Problem = require('../models/Problem');

// Local Offline Knowledge Base for popular DSA problems (fallback mode)
const getOfflineResponse = (problemTitle, action, messageText = '') => {
  const title = (problemTitle || '').toLowerCase();
  const msg = (messageText || '').toLowerCase();

  // 1. Identify specific problems for exact code / hints
  const isTwoSum = title.includes('two sum');
  const isKadane = title.includes('kadane') || title.includes('maximum subarray');
  const isReverseLL = title.includes('reverse linked list');
  const isCycleLL = title.includes('cycle') || title.includes('detect cycle');
  const isCoinChange = title.includes('coin change');

  // Check if user is asking for code specifically via chat message
  const wantsCode = msg.includes('code') || msg.includes('solution') || msg.includes('java') || msg.includes('c++') || msg.includes('python') || msg.includes('javascript') || action === 'solution';
  const wantsHint = msg.includes('hint') || action === 'hint';
  const wantsComplexity = msg.includes('complexity') || msg.includes('time') || msg.includes('space') || action === 'complexity';
  const wantsTips = msg.includes('tip') || msg.includes('interview') || action === 'tips';

  if (wantsHint) {
    if (isTwoSum) {
      return `### 💡 Hints for Two Sum:
1. **Hint 1**: Brute force involves using nested loops to check every pair. Can we optimize this using extra space?
2. **Hint 2**: If the current number is \`x\`, we are looking for \`target - x\`. Have we seen this complement before?
3. **Hint 3**: Use a Hash Map to store numbers we have visited so far along with their indices. When visiting a new number, check if its complement is already in the map.`;
    }
    if (isKadane) {
      return `### 💡 Hints for Kadane's Algorithm:
1. **Hint 1**: At each index, we have two choices: add the current element to the existing subarray sum, or start a new subarray from this element.
2. **Hint 2**: Keep track of the current maximum sum ending at the current position, and the global maximum sum found so far.
3. **Hint 3**: If the current sum becomes negative, reset it to 0 since a negative sum will only reduce the sum of subsequent elements.`;
    }
    if (isReverseLL) {
      return `### 💡 Hints for Reverse Linked List:
1. **Hint 1**: You can reverse the list either iteratively or recursively. Iterative is generally easier to visualize.
2. **Hint 2**: Maintain three pointers: \`prev\`, \`curr\`, and \`next\`. 
3. **Hint 3**: At each step, store the next node, point \`curr.next\` to \`prev\`, and slide the pointers forward.`;
    }
    return `### 💡 Hints for "${problemTitle}":
1. **Hint 1**: Write down 2-3 small test cases manually. Identify the brute-force method first.
2. **Hint 2**: Look for repeated sub-calculations. Can you save state using a Hash Map, two pointers, or a DP table?
3. **Hint 3**: Handle boundary edge cases: empty inputs, arrays with a single element, negative numbers, or integer overflow conditions.`;
  }

  if (wantsCode) {
    if (isTwoSum) {
      return `### 💻 Optimal Solutions for **Two Sum** (Hash Map Approach):

Time Complexity: $O(N)$ | Space Complexity: $O(N)$

\`\`\`cpp
// C++ Solution
#include <vector>
#include <unordered_map>
class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        std::unordered_map<int, int> seen;
        for (int i = 0; i < nums.size(); ++i) {
            int complement = target - nums[i];
            if (seen.find(complement) != seen.end()) {
                return {seen[complement], i};
            }
            seen[nums[i]] = i;
        }
        return {};
    }
};
\`\`\`

\`\`\`java
// Java Solution
import java.util.HashMap;
class Solution {
    public int[] twoSum(int[] nums, int target) {
        HashMap<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (seen.containsKey(complement)) {
                return new int[] { seen.get(complement), i };
            }
            seen.put(nums[i], i);
        }
        return new int[] {};
    }
}
\`\`\`

\`\`\`python
# Python Solution
class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        seen = {}
        for i, num in enumerate(nums):
            complement = target - num
            if complement in seen:
                return [seen[complement], i]
            seen[num] = i
        return []
\`\`\`

\`\`\`javascript
// JavaScript Solution
function twoSum(nums, target) {
    const seen = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (seen.has(complement)) {
            return [seen.get(complement), i];
        }
        seen.set(nums[i], i);
    }
    return [];
}
\`\`\`
`;
    }
    if (isKadane) {
      return `### 💻 Optimal Solutions for **Kadane's Algorithm** (Maximum Subarray):

Time Complexity: $O(N)$ | Space Complexity: $O(1)$

\`\`\`cpp
// C++ Solution
#include <vector>
#include <algorithm>
class Solution {
public:
    int maxSubArray(std::vector<int>& nums) {
        int max_so_far = nums[0];
        int curr_max = nums[0];
        for (size_t i = 1; i < nums.size(); ++i) {
            curr_max = std::max(nums[i], curr_max + nums[i]);
            max_so_far = std::max(max_so_far, curr_max);
        }
        return max_so_far;
    }
};
\`\`\`

\`\`\`java
// Java Solution
class Solution {
    public int maxSubArray(int[] nums) {
        int maxSoFar = nums[0];
        int currMax = nums[0];
        for (int i = 1; i < nums.length; i++) {
            currMax = Math.max(nums[i], currMax + nums[i]);
            maxSoFar = Math.max(maxSoFar, currMax);
        }
        return maxSoFar;
    }
}
\`\`\`

\`\`\`python
# Python Solution
class Solution:
    def maxSubArray(self, nums: list[int]) -> int:
        max_so_far = nums[0]
        curr_max = nums[0]
        for num in nums[1:]:
            curr_max = max(num, curr_max + num)
            max_so_far = max(max_so_far, curr_max)
        return max_so_far
\`\`\`

\`\`\`javascript
// JavaScript Solution
function maxSubArray(nums) {
    let maxSoFar = nums[0];
    let currMax = nums[0];
    for (let i = 1; i < nums.length; i++) {
        currMax = Math.max(nums[i], currMax + nums[i]);
        maxSoFar = Math.max(maxSoFar, currMax);
    }
    return maxSoFar;
}
\`\`\`
`;
    }
    return `### 💻 Code Templates for **${problemTitle}**:

Here is the standard structural boilerplates. Fill in the logical constraints of the problem.

\`\`\`cpp
// C++ Template
class Solution {
public:
    // Solve the problem
    void solve() {
        // Implement optimal DSA patterns here
    }
};
\`\`\`

\`\`\`java
// Java Template
class Solution {
    public void solve() {
        // Implement optimal DSA patterns here
    }
}
\`\`\`

\`\`\`python
# Python Template
class Solution:
    def solve(self):
        # Implement optimal DSA patterns here
        pass
\`\`\`

\`\`\`javascript
// JavaScript Template
function solve() {
    // Implement optimal DSA patterns here
}
\`\`\`
`;
  }

  if (wantsComplexity) {
    return `### 📊 Complexity Analysis for **${problemTitle}**:

- **Brute Force Approach**:
  - Time Complexity: $O(N^2)$ (Nested loops verifying every pair/subarray combination)
  - Space Complexity: $O(1)$ (In-place pointer comparison)
  
- **Optimal Approach**:
  - Time Complexity: $O(N)$ (Single traversal, leveraging linear memory hashing)
  - Space Complexity: $O(N)$ (Hash table storing previously visited elements)
  
- **Interview Highlight**:
  - Ask the interviewer if negative numbers are allowed, if the array is sorted (which allows a $O(N)$ time, $O(1)$ space two-pointers approach), or if duplicates exist.`;
  }

  if (wantsTips) {
    return `### 🎯 Interview Tips for **${problemTitle}**:

1. **Ask Clarifying Questions**: Ask if the inputs can contain negative values, if memory limits are strict, or if you can overwrite the input array.
2. **Explain Before Coding**: Do not start writing code immediately. Clearly articulate the brute-force approach first, state its $O(N^2)$ complexity, and then pitch your $O(N)$ optimization.
3. **Trace Test Cases**: Dry-run your solution with a simple test case. Walk through pointers values step-by-step.
4. **Identify Edge Cases**: Empty array, single-item arrays, integer values wrapping around limits (e.g. \`INT_MAX\`).`;
  }

  // General Chat message responses fallback
  return `### 🤖 Code2Hire DSA Mentor:
I am here to help you solve **${problemTitle}**.

Here are some quick shortcuts you can use:
- Click **Get Hint** to request progressive suggestions.
- Click **Optimal Solution** to see language templates (C++, Java, Python, JS).
- Click **Complexity Analysis** to view time and space breakdowns.
- Write any specific question (e.g. *"Can we solve this using sorting?"*) in the chat box!

*Your message: "${messageText}"*`;
};

// @desc    Clear doubts on a DSA problem
// @route   POST /api/ai/chat
// @access  Private
exports.askAi = async (req, res) => {
  const { problemId, message, action } = req.body;

  if (!problemId) {
    return res.status(400).json({ success: false, message: 'Problem context is required' });
  }

  let problemDetails = {};
  if (global.MOCK_MODE) {
    const prob = global.mockDb.problems.find(p => p._id === problemId);
    problemDetails = prob || { title: 'Unknown Problem', topic: 'General' };
  } else {
    try {
      const prob = await Problem.findById(problemId);
      if (prob) problemDetails = prob;
    } catch (e) {
      problemDetails = { title: 'Unknown Problem', topic: 'General' };
    }
  }

  const apiKey = process.env.GEMINI_API_KEY;

  // 1. Fallback to Offline Mode if no Gemini key is provided
  if (!apiKey || apiKey.trim() === '') {
    const reply = getOfflineResponse(problemDetails.title, action, message);
    return res.status(200).json({
      success: true,
      message: reply,
      isMock: true,
    });
  }

  // 2. Query Gemini Pro API
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    // Prepare prompting system guidelines
    const promptContext = `
      You are an expert DSA interview mentor helping a student with the coding problem "${problemDetails.title}".
      Topic of the problem: "${problemDetails.topic}".
      Difficulty of the problem: "${problemDetails.difficulty}".
      External reference: "${problemDetails.link}".
      
      User Action selected: ${action || 'General Chat'}.
      Student question/chat message: "${message || ''}".
      
      Instructions:
      - Be encouraging, precise, and professional.
      - Format code blocks properly in markdown inside triple backticks.
      - Keep explanations focused on data structures and algorithms patterns.
      - If they click "Get Hint", don't give the complete solution immediately; give progressive logical hints.
      - If they request solution code, generate standard, clean solutions in Java, C++, Python, and JavaScript.
      - Always state Time and Space complexities.
    `;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: promptContext,
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: Status ${response.status}`);
    }

    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response received from AI model.';

    res.status(200).json({
      success: true,
      message: reply,
      isMock: false,
    });
  } catch (error) {
    console.error('Gemini Request Failed:', error.message);
    // Fallback to offline solver if API fails midway (e.g. network/rate limit)
    const reply = getOfflineResponse(problemDetails.title, action, message);
    res.status(200).json({
      success: true,
      message: reply + '\n\n*(Note: Fallback offline solver active due to network API error)*',
      isMock: true,
    });
  }
};
