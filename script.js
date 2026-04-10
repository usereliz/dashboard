async function fetchUser() {
    const username = document.getElementById('username').value.trim();
    
    if (!username) {
        showError('Please enter a GitHub username');
        return;
    }

    // Show loading, hide previous results
    document.getElementById('loading').classList.remove('hidden');
    document.getElementById('error').classList.add('hidden');
    document.getElementById('result').classList.add('hidden');

    try {
        // Fetch user data
        const userResponse = await fetch(`https://api.github.com/users/${username}`);
        
        if (!userResponse.ok) {
            throw new Error('User not found');
        }
        
        const userData = await userResponse.json();
        
        // Fetch user repos
        const reposResponse = await fetch(`https://api.github.com/users/${username}/repos?per_page=5&sort=updated`);
        const reposData = await reposResponse.json();
        
        // Display data
        displayUser(userData, reposData);
        
    } catch (error) {
        showError(error.message);
    } finally {
        document.getElementById('loading').classList.add('hidden');
    }
}

function displayUser(user, repos) {
    // Get top language
    const languages = {};
    repos.forEach(repo => {
        if (repo.language) {
            languages[repo.language] = (languages[repo.language] || 0) + 1;
        }
    });
    const topLanguage = Object.keys(languages).sort((a,b) => languages[b] - languages[a])[0] || 'N/A';
    
    // Create HTML
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = `
        <div class="user-card">
            <img class="avatar" src="${user.avatar_url}" alt="${user.login}">
            <div class="user-name">${user.name || user.login}</div>
            <div class="user-login">@${user.login}</div>
            ${user.bio ? `<div class="bio">${user.bio}</div>` : ''}
            
            <div class="stats">
                <div class="stat">
                    <div class="stat-number">${user.public_repos}</div>
                    <div class="stat-label">Repositories</div>
                </div>
                <div class="stat">
                    <div class="stat-number">${user.followers}</div>
                    <div class="stat-label">Followers</div>
                </div>
                <div class="stat">
                    <div class="stat-number">${user.following}</div>
                    <div class="stat-label">Following</div>
                </div>
            </div>
            
            <div class="stats" style="background: #e8eaf6">
                <div class="stat">
                    <div class="stat-number">⭐ ${topLanguage}</div>
                    <div class="stat-label">Top Language</div>
                </div>
                <div class="stat">
                    <div class="stat-number">
                        <a href="${user.html_url}" target="_blank">🔗 View Profile</a>
                    </div>
                    <div class="stat-label">GitHub</div>
                </div>
            </div>
            
            <div class="repos">
                <strong>📁 Latest Repositories:</strong>
                ${repos.map(repo => `
                    <div class="repo">
                        <div class="repo-name">
                            <a href="${repo.html_url}" target="_blank">${repo.name}</a>
                        </div>
                        ${repo.description ? `<div style="font-size: 13px; color: #666">${repo.description.substring(0, 80)}</div>` : ''}
                        ${repo.language ? `<div class="repo-lang">📝 ${repo.language}</div>` : ''}
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    resultDiv.classList.remove('hidden');
}

function showError(message) {
    const errorDiv = document.getElementById('error');
    errorDiv.innerHTML = `❌ ${message}`;
    errorDiv.classList.remove('hidden');
}

// Allow Enter key to search
document.getElementById('username').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        fetchUser();
    }
});