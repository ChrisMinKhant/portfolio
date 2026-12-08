(function () {
  const data = window.SITE_DATA;
  if (!data) return;

  const HOME_POST_LIMIT = 5;
  const contentCache = new Map();

  const state = {
    searchQuery: "",
    showAllPosts: false,
  };

  function isMarkdownPath(value) {
    return (
      typeof value === "string" &&
      !value.includes("\n") &&
      /\.md$/i.test(value.trim())
    );
  }

  function getCachedContent(item) {
    if (!item || !item.content) return "";
    if (isMarkdownPath(item.content)) {
      return contentCache.get(item.content) || "";
    }
    return item.content;
  }

  async function loadMarkdown(item) {
    if (!item || !item.content) return "";
    if (!isMarkdownPath(item.content)) return item.content;
    const path = item.content.trim();
    if (contentCache.has(path)) return contentCache.get(path);
    const res = await fetch(path);
    if (!res.ok) {
      throw new Error(`Failed to load ${path} (${res.status})`);
    }
    const text = await res.text();
    contentCache.set(path, text);
    return text;
  }

  function slugify(text) {
    return (text || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function getPostSlug(post) {
    return post.slug || slugify(post.title) || post.date;
  }

  function getContributionSlug(item) {
    return item.slug || slugify(item.title) || String(item.year);
  }

  function getPostExcerpt(post) {
    if (post.excerpt) return post.excerpt;
    const body = getCachedContent(post);
    const firstLine = body
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l && !l.startsWith("#") && !l.startsWith("```"));
    if (!firstLine) return "";
    const plain = firstLine.replace(/[*_`>#-]/g, "").trim();
    return plain.length > 140 ? `${plain.slice(0, 137)}...` : plain;
  }

  // --- Safe minimal Markdown -> HTML renderer ---
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInline(text) {
    let out = escapeHtml(text);
    // Inline code
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    // Links [text](url)
    out = out.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+|#[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
    );
    // Bold **text**
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    // Italic *text*
    out = out.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
    return out;
  }

  function renderMarkdown(md) {
    const lines = md.trim().split(/\r?\n/);
    const html = [];
    let inCode = false;
    let codeLines = [];
    let listType = null; // 'ul' | 'ol'

    function closeList() {
      if (listType) {
        html.push(`</${listType}>`);
        listType = null;
      }
    }

    for (const rawLine of lines) {
      const line = rawLine.trimEnd();

      if (line.startsWith("```")) {
        closeList();
        if (!inCode) {
          inCode = true;
          codeLines = [];
        } else {
          html.push(
            `<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`,
          );
          inCode = false;
        }
        continue;
      }

      if (inCode) {
        codeLines.push(rawLine);
        continue;
      }

      const trimmed = line.trim();
      if (!trimmed) {
        closeList();
        continue;
      }

      if (/^---+$/.test(trimmed)) {
        closeList();
        html.push("<hr>");
        continue;
      }

      const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
      if (headingMatch) {
        closeList();
        const level = Math.min(headingMatch[1].length + 1, 4); // keep h1 for article title
        html.push(`<h${level}>${formatInline(headingMatch[2])}</h${level}>`);
        continue;
      }

      if (trimmed.startsWith("> ")) {
        closeList();
        html.push(
          `<blockquote><p>${formatInline(trimmed.slice(2))}</p></blockquote>`,
        );
        continue;
      }

      const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
      if (ulMatch) {
        if (listType !== "ul") {
          closeList();
          listType = "ul";
          html.push("<ul>");
        }
        html.push(`<li>${formatInline(ulMatch[1])}</li>`);
        continue;
      }

      const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
      if (olMatch) {
        if (listType !== "ol") {
          closeList();
          listType = "ol";
          html.push("<ol>");
        }
        html.push(`<li>${formatInline(olMatch[1])}</li>`);
        continue;
      }

      closeList();
      html.push(`<p>${formatInline(trimmed)}</p>`);
    }

    closeList();
    if (inCode) {
      html.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
    }
    return html.join("\n");
  }

  function estimateReadTime(text) {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 200));
    return `${mins} min read`;
  }

  // --- DOM Helpers ---
  const $ = (id) => document.getElementById(id);

  function renderProfile() {
    const { profile } = data;
    document.title = `${profile.name} — Journal & Portfolio`;
    $("brand-name").textContent = profile.name;
    $("hero-headline").textContent = profile.headline;
    $("hero-bio").textContent = profile.bio;

    const emailBtn = $("hero-email");
    if (profile.email) {
      emailBtn.href = `mailto:${profile.email}`;
    } else {
      emailBtn.classList.add("hidden");
    }

    $("footer-copy").innerHTML =
      `&copy; ${new Date().getFullYear()} <strong>${escapeHtml(
        profile.name,
      )}</strong>`;

    const footerLinks = $("footer-links");
    footerLinks.innerHTML = profile.links
      .map(
        (l) =>
          `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
            l.label,
          )}</a>`,
      )
      .join("");
  }

  function getSortedPosts() {
    return [...data.posts].sort((a, b) => b.date.localeCompare(a.date));
  }

  function renderJournalList() {
    const list = $("journal-list");
    const toggleBtn = $("journal-toggle");
    const query = state.searchQuery.trim().toLowerCase();
    const matched = getSortedPosts().filter((post) => {
      const body = getCachedContent(post).toLowerCase();
      return (
        !query ||
        post.title.toLowerCase().includes(query) ||
        getPostExcerpt(post).toLowerCase().includes(query) ||
        body.includes(query)
      );
    });

    if (matched.length === 0) {
      list.innerHTML = `<li class="empty-state">No journal entries match your search.</li>`;
      toggleBtn.classList.add("hidden");
      return;
    }

    const isLimited = !query && !state.showAllPosts && matched.length > HOME_POST_LIMIT;
    const visiblePosts = isLimited ? matched.slice(0, HOME_POST_LIMIT) : matched;

    if (!query && matched.length > HOME_POST_LIMIT) {
      toggleBtn.textContent = state.showAllPosts
        ? "Show fewer"
        : `Show all ${matched.length} entries`;
      toggleBtn.classList.remove("hidden");
    } else {
      toggleBtn.classList.add("hidden");
    }

    list.innerHTML = visiblePosts
      .map((post) => {
        const slug = getPostSlug(post);
        const excerpt = getPostExcerpt(post);
        const cachedBody = getCachedContent(post);
        const readTimeHtml = cachedBody
          ? `<span>&middot;</span><span>${estimateReadTime(cachedBody)}</span>`
          : "";
        return `
          <li class="journal-item">
            <div class="journal-meta">
              <span class="journal-date">${escapeHtml(post.date)}</span>
              ${readTimeHtml}
            </div>
            <a class="journal-link" href="#post/${encodeURIComponent(slug)}">
              <h3 class="journal-title">${escapeHtml(post.title)}</h3>
              <p class="journal-excerpt">${escapeHtml(excerpt)}</p>
            </a>
          </li>
        `;
      })
      .join("");
  }

  function renderProjects() {
    const grid = $("projects-grid");
    grid.innerHTML = data.projects
      .map((project) => {
        const stackHtml = (project.stack || [])
          .map((tech) => `<span class="tag-chip">${escapeHtml(tech)}</span>`)
          .join("");
        const links = [];
        if (project.liveUrl) {
          links.push(
            `<a href="${escapeHtml(
              project.liveUrl,
            )}" target="_blank" rel="noopener noreferrer">Live</a>`,
          );
        }
        if (project.repoUrl) {
          links.push(
            `<a href="${escapeHtml(
              project.repoUrl,
            )}" target="_blank" rel="noopener noreferrer">Code</a>`,
          );
        }

        return `
          <article class="project-card">
            <div>
              <h3>${escapeHtml(project.title)}</h3>
              <p>${escapeHtml(project.description)}</p>
            </div>
            <div class="project-footer">
              <div class="project-stack">${stackHtml}</div>
              <div class="project-links">${links.join("")}</div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderSkills() {
    const container = $("skills-list");
    container.innerHTML = data.skills
      .map((skill) => {
        const name = typeof skill === "string" ? skill : skill.name;
        return `<span class="skill-tag">${escapeHtml(name)}</span>`;
      })
      .join("");
  }

  function renderContributions() {
    const list = $("contributions-list");
    list.innerHTML = data.contributions
      .map((item) => {
        let titleHtml = escapeHtml(item.title);
        if (item.content) {
          titleHtml = `<a href="#contribution/${encodeURIComponent(
            getContributionSlug(item),
          )}">${escapeHtml(item.title)}</a>`;
        } else if (item.url) {
          titleHtml = `<a href="${escapeHtml(
            item.url,
          )}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a>`;
        }
        return `
          <li class="contribution-item">
            <span class="contribution-year">${escapeHtml(item.year)}</span>
            <div class="contribution-content">
              <h3>${titleHtml}</h3>
              <p>${escapeHtml(item.description)}</p>
            </div>
          </li>
        `;
      })
      .join("");
  }

  // --- Routing & Article Reader ---
  function showHome() {
    $("home-view").classList.remove("hidden");
    $("article-view").classList.add("hidden");
    $("reading-progress").style.width = "0%";
    document.title = `${data.profile.name} — Journal & Portfolio`;
  }

  async function showArticle(slug) {
    const posts = getSortedPosts();
    const index = posts.findIndex((p) => getPostSlug(p) === slug);
    if (index === -1) {
      showHome();
      return;
    }

    const post = posts[index];
    $("home-view").classList.add("hidden");
    $("article-view").classList.remove("hidden");
    const backLink = document.querySelector("#article-view .back-link");
    backLink.href = "#journal";
    backLink.innerHTML = "&larr; Back to all entries";

    $("article-meta").innerHTML = `<span class="journal-date">${escapeHtml(
      post.date,
    )}</span>`;
    $("article-title").textContent = post.title;
    $("article-body").innerHTML = `<p class="empty-state">Loading...</p>`;

    const prevPost = posts[index + 1]; // older
    const nextPost = posts[index - 1]; // newer
    const navHtml = [];
    navHtml.push(
      prevPost
        ? `<a href="#post/${encodeURIComponent(getPostSlug(prevPost))}">&larr; ${escapeHtml(
            prevPost.title,
          )}</a>`
        : `<span></span>`,
    );
    navHtml.push(
      nextPost
        ? `<a href="#post/${encodeURIComponent(getPostSlug(nextPost))}">${escapeHtml(
            nextPost.title,
          )} &rarr;</a>`
        : `<span></span>`,
    );
    $("article-nav").innerHTML = navHtml.join("");

    document.title = `${post.title} — ${data.profile.name}`;
    window.scrollTo({ top: 0, behavior: "instant" });

    try {
      const md = await loadMarkdown(post);
      $("article-meta").innerHTML = `
        <span class="journal-date">${escapeHtml(post.date)}</span>
        <span>&middot;</span>
        <span>${estimateReadTime(md)}</span>
      `;
      $("article-body").innerHTML = renderMarkdown(md);
    } catch (err) {
      $("article-body").innerHTML = `<p class="empty-state">Could not load markdown content. Serve this site over HTTP or GitHub Pages.</p>`;
    }
  }

  async function showContribution(slug) {
    const items = data.contributions || [];
    const item = items.find((c) => getContributionSlug(c) === slug);
    if (!item || !item.content) {
      showHome();
      return;
    }

    $("home-view").classList.add("hidden");
    $("article-view").classList.remove("hidden");
    const backLink = document.querySelector("#article-view .back-link");
    backLink.href = "#contributions";
    backLink.innerHTML = "&larr; Back to contributions";

    const externalLink = item.url
      ? `<span>&middot;</span><a href="${escapeHtml(
          item.url,
        )}" target="_blank" rel="noopener noreferrer">View reference &nearr;</a>`
      : "";

    $("article-meta").innerHTML = `<span class="journal-date">${escapeHtml(
      item.year,
    )}</span>${externalLink}`;
    $("article-title").textContent = item.title;
    $("article-body").innerHTML = `<p class="empty-state">Loading...</p>`;
    $("article-nav").innerHTML = "";

    document.title = `${item.title} — ${data.profile.name}`;
    window.scrollTo({ top: 0, behavior: "instant" });

    try {
      const md = await loadMarkdown(item);
      $("article-body").innerHTML = renderMarkdown(md);
    } catch (err) {
      $("article-body").innerHTML = `<p class="empty-state">Could not load markdown content. Serve this site over HTTP or GitHub Pages.</p>`;
    }
  }

  function handleRoute() {
    const hash = window.location.hash || "";
    if (hash.startsWith("#post/")) {
      const slug = decodeURIComponent(hash.slice(6));
      showArticle(slug);
    } else if (hash.startsWith("#contribution/")) {
      const slug = decodeURIComponent(hash.slice(14));
      showContribution(slug);
    } else {
      showHome();
      if (hash && hash !== "#") {
        const target = document.querySelector(hash);
        if (target) target.scrollIntoView();
      }
    }
  }

  function updateReadingProgress() {
    if ($("article-view").classList.contains("hidden")) return;
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const pct =
      docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    $("reading-progress").style.width = `${pct}%`;
  }

  // --- Init ---
  renderProfile();
  renderJournalList();
  renderProjects();
  renderSkills();
  renderContributions();

  Promise.allSettled(data.posts.map((post) => loadMarkdown(post))).then(() => {
    renderJournalList();
  });

  $("journal-search").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderJournalList();
  });

  $("journal-toggle").addEventListener("click", () => {
    state.showAllPosts = !state.showAllPosts;
    renderJournalList();
  });

  window.addEventListener("hashchange", handleRoute);
  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  handleRoute();
})();
