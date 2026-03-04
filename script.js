const searchInput = document.getElementById("search");
const searchBtn = document.getElementById("search-btn");
const profileContainer = document.getElementById("profile-container");
const errorContainer = document.getElementById("error-container");
const avatar = document.getElementById("avatar");
const nameElement = document.getElementById("name");
const usernameElement = document.getElementById("username");
const bioElement = document.getElementById("bio");
const locationElement = document.getElementById("location");
const joinedDateElement = document.getElementById("joined-date");
const profileLink = document.getElementById("profile-link");
const followers = document.getElementById("followers");
const following = document.getElementById("following");
const repos = document.getElementById("repos");
const companyElement = document.getElementById("company");
const blogElement = document.getElementById("blog");
const twitterElement = document.getElementById("twitter");
const companyContainer = document.getElementById("company-container");
const blogContainer = document.getElementById("blog-container");
const twitterContainer = document.getElementById("twitter-container");
const reposContainer = document.getElementById("repos-container");


searchBtn.addEventListener("click", searchUser)
searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") searchUser()
})

async function searchUser() {
    const username = searchInput.value.trim()


    if(!username) return alert("Please enter a username");


    try {
        profileContainer.classList.add("hidden")
        errorContainer.classList.add("hidden")
        const response = await fetch(`https://api.github.com/users/${username}`)
        if(!response.ok) throw new Error("User not found");
        
        const userData = await response.json();
        console.log("user data is here", userData)

        displayUserData(userData)

        fetchRepos(userData.repos_url)
    } catch (error) {
        showError()
    }
}


async function fetchRepos(url) {
    reposContainer.innerHTML = `<div class="loading-repos">
    Loading repositories...</div>`

    try {
        const response = await fetch(url + "?per_page=6")
        const repos = await response.json()

        displayRepos(repos)
    } catch (error) {
        reposContainer.innerHTML = `<div class="no-repos">
        ${error.message}</div>`
    }
}


function displayRepos(repo) {
    if (repo.length === 0) {
        reposContainer.innerHTML = `<div class="no-repos">
        No Repositories found</div>`
        return;
    }

    reposContainer.innerHTML = "";

    repo.forEach(rep => {
        const repoCard = document.createElement("div")
        repoCard.className = "repo-card"

        const updatedAt = formatDate(rep.updated_at)

        repoCard.innerHTML = `
      <a href="${rep.html_url}" target="_blank" class="repo-name">
        <i class="fas fa-code-branch"></i> ${rep.name}
      </a>
      <p class="repo-description">${rep.description || "No description available"}</p>
      <div class="repo-meta">
        ${
          rep.language
            ? `
          <div class="repo-meta-item">
            <i class="fas fa-circle"></i> ${rep.language}
          </div>
        `
            : ""
        }
        <div class="repo-meta-item">
          <i class="fas fa-star"></i> ${rep.stargazers_count}
        </div>
        <div class="repo-meta-item">
          <i class="fas fa-code-fork"></i> ${rep.forks_count}
        </div>
        <div class="repo-meta-item">
          <i class="fas fa-history"></i> ${updatedAt}
        </div>
      </div>
    `;

    reposContainer.appendChild(repoCard)
    })
}

function displayUserData(user) {
    avatar.src = user.avatar_url
    nameElement.textContent = user.name || user.login
    usernameElement.textContent = `@${user.login}`
    bioElement.textContent = user.bio || "No bio available"

    locationElement.textContent = user.location || "Not specified"

    joinedDateElement.textContent = formatDate(user.created_at)

    profileLink.href = user.html_url;
    followers.textContent = user.followers;
    following.textContent = user.following;
    repos.textContent = user.public_repos;


    if (user.company) companyElement.textContent = user.company;
  else companyElement.textContent = "Not specified";

  if (user.blog) {
    blogElement.textContent = user.blog;
    blogElement.href = user.blog.startsWith("http") ? user.blog : `https://${user.blog}`;
  } else {
    blogElement.textContent = "No website";
    blogElement.href = "#";
  }

  blogContainer.style.display = "flex";

  if (user.twitter_username) {
    twitterElement.textContent = `@${user.twitter_username}`;
    twitterElement.href = `https://twitter.com/${user.twitter_username}`;
  } else {
    twitterElement.textContent = "No Twitter";
    twitterElement.href = "#";
  }

  twitterContainer.style.display = "flex";

  // show the profile
  profileContainer.classList.remove("hidden");
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString("en-US",{
        year: "numeric",
        month:"short",
        day:"numeric"
    }
    )

}

function showError() {
    errorContainer.classList.remove("hidden")
    profileContainer.classList.add("hidden")
}
