document.addEventListener('DOMContentLoaded', () => {
    const teamGrid = document.getElementById('teamGrid');
    const loadingEl = document.getElementById('loading');
    const errorEl = document.getElementById('error-message');
    const searchInput = document.getElementById('searchInput');
    const roleFilter = document.getElementById('roleFilter');
    
    // Modal Elements
    const modal = document.getElementById('profileModal');
    const closeModalBtn = document.getElementById('closeModal');
    const modalImage = document.getElementById('modalImage');
    const modalName = document.getElementById('modalName');
    const modalRole = document.getElementById('modalRole');
    const modalBio = document.getElementById('modalBio');
    const modalSocials = document.getElementById('modalSocials');

    let teamData = [];

    // Font Awesome mapping for social icons
    const iconMap = {
        'github': 'fa-github',
        'linkedin': 'fa-linkedin',
        'twitter': 'fa-twitter',
        'dribbble': 'fa-dribbble',
        'instagram': 'fa-instagram',
        'facebook': 'fa-facebook'
    };

    // 1. Fetch Data
    async function fetchTeamData() {
        try {
            // Simulated network delay for effect
            await new Promise(resolve => setTimeout(resolve, 800));
            
            const response = await fetch('team.json');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            teamData = await response.json();
            
            loadingEl.classList.add('hidden');
            renderTeam(teamData);
            
        } catch (error) {
            console.error("Could not fetch team data:", error);
            loadingEl.classList.add('hidden');
            errorEl.classList.remove('hidden');
        }
    }

    // 2. Render Team Cards
    function renderTeam(data) {
        teamGrid.innerHTML = ''; // Clear current grid
        
        if (data.length === 0) {
            teamGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary); padding: 2rem;">No team members found matching your criteria.</p>';
            return;
        }

        data.forEach((member, index) => {
            const card = document.createElement('div');
            card.className = 'team-card card-enter';
            // Stagger animation
            card.style.animationDelay = `${index * 0.1}s`;
            
            // Build social links HTML
            let socialLinksHTML = '';
            if (member.social_links) {
                for (const [platform, url] of Object.entries(member.social_links)) {
                    const iconClass = iconMap[platform.toLowerCase()] || 'fa-link';
                    socialLinksHTML += `<a href="${url}" target="_blank" class="social-link" onclick="event.stopPropagation()"><i class="fa-brands ${iconClass}"></i></a>`;
                }
            }

            card.innerHTML = `
                <div class="card-image-wrapper">
                    <!-- Added loading attribute for lazy loading -->
                    <img src="${member.image_url}" alt="${member.name}" class="card-image" loading="lazy" onerror="this.src='https://via.placeholder.com/300x300/1e293b/94a3b8?text=Image+Not+Found'">
                </div>
                <div class="card-content">
                    <h2 class="card-name">${member.name}</h2>
                    <p class="card-role">${member.role}</p>
                    <p class="card-bio">${member.bio}</p>
                    <div class="card-socials">
                        ${socialLinksHTML}
                    </div>
                </div>
            `;
            
            // Add click event for modal
            card.addEventListener('click', () => openModal(member));
            
            teamGrid.appendChild(card);
        });
    }

    // 3. Search and Filter Logic
    function filterData() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedRole = roleFilter.value;

        const filteredData = teamData.filter(member => {
            const matchesSearch = member.name.toLowerCase().includes(searchTerm);
            const matchesRole = selectedRole === 'All' || member.role === selectedRole;
            return matchesSearch && matchesRole;
        });

        renderTeam(filteredData);
    }

    searchInput.addEventListener('input', filterData);
    roleFilter.addEventListener('change', filterData);

    // 4. Modal Logic
    function openModal(member) {
        modalImage.src = member.image_url;
        modalImage.onerror = () => { modalImage.src = 'https://via.placeholder.com/400x400/1e293b/94a3b8?text=Image+Not+Found' };
        modalName.textContent = member.name;
        modalRole.textContent = member.role;
        modalBio.textContent = member.bio;
        
        // Build social links
        modalSocials.innerHTML = '';
        if (member.social_links) {
            for (const [platform, url] of Object.entries(member.social_links)) {
                const iconClass = iconMap[platform.toLowerCase()] || 'fa-link';
                modalSocials.innerHTML += `<a href="${url}" target="_blank" class="social-link"><i class="fa-brands ${iconClass}"></i></a>`;
            }
        }
        
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }

    function closeModal() {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }

    closeModalBtn.addEventListener('click', closeModal);
    
    // Close modal on clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            closeModal();
        }
    });

    // Initialize
    fetchTeamData();
});
