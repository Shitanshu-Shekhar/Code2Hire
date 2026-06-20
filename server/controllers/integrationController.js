// @desc    Get LeetCode stats for a username
// @route   GET /api/integrations/leetcode/:username
// @access  Private
exports.getLeetCodeStats = async (req, res) => {
  const { username } = req.params;

  if (!username) {
    return res.status(400).json({ success: false, message: 'LeetCode username is required' });
  }

  try {
    const graphqlQuery = {
      query: `
        query userProblemsSolved($username: String!) {
          matchedUser(username: $username) {
            submitStats {
              acSubmissionNum {
                difficulty
                count
              }
            }
          }
        }
      `,
      variables: { username },
    };

    const leetcodeResponse = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Referer': 'https://leetcode.com',
      },
      body: JSON.stringify(graphqlQuery),
    });

    if (!leetcodeResponse.ok) {
      throw new Error(`LeetCode API returned status ${leetcodeResponse.status}`);
    }

    const result = await leetcodeResponse.json();

    if (result.errors) {
      throw new Error(result.errors[0].message || 'LeetCode API Error');
    }

    const stats = result.data.matchedUser?.submitStats?.acSubmissionNum;

    if (!stats) {
      return res.status(404).json({ success: false, message: 'User not found on LeetCode' });
    }

    // Map stats array into standard object
    const solvedStats = {
      all: stats.find((s) => s.difficulty === 'All')?.count || 0,
      easy: stats.find((s) => s.difficulty === 'Easy')?.count || 0,
      medium: stats.find((s) => s.difficulty === 'Medium')?.count || 0,
      hard: stats.find((s) => s.difficulty === 'Hard')?.count || 0,
    };

    res.status(200).json({
      success: true,
      username,
      solvedStats,
    });
  } catch (error) {
    console.error(`LeetCode Integration Error: ${error.message}`);
    // Graceful fallback mock data for testing/offline scenarios
    res.status(200).json({
      success: true,
      isFallback: true,
      username,
      solvedStats: {
        all: 75,
        easy: 40,
        medium: 30,
        hard: 5,
      },
      message: 'Using simulated statistics due to API network error.',
    });
  }
};

// @desc    Get GitHub user details and recent repos
// @route   GET /api/integrations/github/:username
// @access  Private
exports.getGitHubProfile = async (req, res) => {
  const { username } = req.params;

  if (!username) {
    return res.status(400).json({ success: false, message: 'GitHub username is required' });
  }

  try {
    // Fetch GitHub User details
    // GitHub API requires a User-Agent header
    const userRes = await fetch(`https://api.github.com/users/${username}`, {
      headers: {
        'User-Agent': 'Code2Hire-App',
      },
    });

    if (!userRes.ok) {
      throw new Error(`GitHub Profile API returned status ${userRes.status}`);
    }

    const userData = await userRes.json();

    // Fetch GitHub User Repos
    const reposRes = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=5`, {
      headers: {
        'User-Agent': 'Code2Hire-App',
      },
    });

    let repos = [];
    if (reposRes.ok) {
      const reposData = await reposRes.json();
      repos = reposData.map((repo) => ({
        name: repo.name,
        description: repo.description || 'No description provided.',
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        language: repo.language || 'HTML/CSS/JS',
        link: repo.html_url,
        updatedAt: repo.updated_at,
      }));
    }

    res.status(200).json({
      success: true,
      username,
      avatarUrl: userData.avatar_url,
      bio: userData.bio || 'Placement preparing student',
      publicRepos: userData.public_repos,
      followers: userData.followers,
      repos,
    });
  } catch (error) {
    console.error(`GitHub Integration Error: ${error.message}`);
    // Graceful fallback mock details
    res.status(200).json({
      success: true,
      isFallback: true,
      username,
      avatarUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80',
      bio: 'Code2Hire Preparation Enlistee',
      publicRepos: 18,
      followers: 42,
      repos: [
        {
          name: 'dsa-practice',
          description: 'Solving daily problems in C++ and JavaScript.',
          stars: 4,
          forks: 1,
          language: 'JavaScript',
          link: 'https://github.com',
          updatedAt: new Date().toISOString(),
        },
        {
          name: 'placement-ready-mern',
          description: 'MERN stack dashboard for placements.',
          stars: 8,
          forks: 2,
          language: 'HTML',
          link: 'https://github.com',
          updatedAt: new Date().toISOString(),
        },
      ],
    });
  }
};
