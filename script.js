document.addEventListener('DOMContentLoaded', () => {
    // === DOM Elements ===
    const loader = document.getElementById('loader');
    const mainContent = document.getElementById('main-content');
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const closeBtn = document.getElementById('close-btn');
    const sidenav = document.getElementById('sidenav');

    // === API Endpoints Configuration ===
    const apiEndpoints = [
        {
            name: 'Berita Umum',
            id: 'liputan6',
            url: 'https://api.nekorinn.my.id/info/liputan6-home',
            processor: (data) => {
                const article = data.result[0];
                return {
                    title: article.title,
                    cover: article.cover,
                    summary: article.summary,
                    url: article.url
                };
            }
        },
        {
            name: 'Info Nekopoi',
            id: 'nekopoi',
            url: 'https://api.nekorinn.my.id/info/nekopoi-latest',
            processor: (data) => {
                const article = data.result.series[0];
                return {
                    title: article.title,
                    cover: article.cover,
                    summary: `Genre: ${article.genre}. Skor: ${article.skor}.`,
                    url: article.url
                };
            }
        },
        {
            name: 'Info Donghua',
            id: 'donghua',
            url: 'https://api.nekorinn.my.id/info/anichin-latest',
            processor: (data) => {
                const article = data.result[0];
                return {
                    title: article.title,
                    cover: article.cover,
                    summary: `Episode terbaru: ${article.episode}. Tipe: ${article.type}.`,
                    url: article.url
                };
            }
        },
        {
            name: 'Info Tourney MLBB',
            id: 'mlbb',
            url: 'https://api.nekorinn.my.id/info/infotourney',
            processor: (data) => {
                const article = data.result[0];
                return {
                    title: article.title,
                    cover: article.imageUrl,
                    summary: article.description,
                    url: article.url
                };
            }
        },
        {
            name: 'Info Komikindo',
            id: 'komikindo',
            url: 'https://api.nekorinn.my.id/info/komikindo-popular',
            processor: (data) => {
                const article = data.result[0];
                return {
                    title: article.title,
                    cover: article.cover,
                    summary: `Author: ${article.author}. Rating: ${article.rating}.`,
                    url: article.url
                };
            }
        },
        {
            name: 'Info Cosplay',
            id: 'cosplay',
            url: 'https://api.nekorinn.my.id/info/cosplaytele-latest',
            processor: (data) => {
                const article = data.result[0];
                return {
                    title: article.title,
                    cover: article.cover,
                    summary: article.excerpt.replace('[...]', ''),
                    url: article.url
                };
            }
        }
    ];

    // === Function to create a news card ===
    function createNewsCard(articleData) {
        return `
            <div class="news-card">
                <img src="${articleData.cover}" alt="${articleData.title}" onerror="this.src='https://via.placeholder.com/400x200?text=Gambar+Error'; this.onerror=null;">
                <div class="card-content">
                    <h3>${articleData.title}</h3>
                    <p>${articleData.summary || 'Tidak ada ringkasan.'}</p>
                    <a href="${articleData.url}" target="_blank" rel="noopener noreferrer" class="read-more">Baca Selengkapnya</a>
                </div>
            </div>
        `;
    }

    // === Main function to fetch and display data ===
    async function loadAllNews() {
        try {
            // Fetch all APIs concurrently
            const requests = apiEndpoints.map(endpoint => fetch(endpoint.url).then(res => {
                if (!res.ok) {
                    throw new Error(`Gagal fetch ${endpoint.name}: ${res.status}`);
                }
                return res.json();
            }));

            const results = await Promise.all(requests);
            
            mainContent.innerHTML = ''; // Clear previous content

            // Process and display each result
            results.forEach((data, index) => {
                const endpoint = apiEndpoints[index];
                if (data && data.status) {
                    const articleData = endpoint.processor(data);
                    const sectionHTML = `
                        <section id="${endpoint.id}" class="category-section">
                            <h2 class="category-title">${endpoint.name}</h2>
                            <div class="news-grid">
                                ${createNewsCard(articleData)}
                            </div>
                        </section>
                    `;
                    mainContent.innerHTML += sectionHTML;
                } else {
                     mainContent.innerHTML += `<p>Gagal memuat berita dari ${endpoint.name}.</p>`;
                }
            });

        } catch (error) {
            console.error('Terjadi kesalahan saat memuat berita:', error);
            mainContent.innerHTML = `<p style="color: red; text-align: center;">Maaf, terjadi kesalahan saat mengambil data berita. Silakan coba lagi nanti.</p>`;
        } finally {
            // Hide loader after a short delay to let the animation finish
            loader.classList.add('hidden');
        }
    }
    
    // === Hamburger Menu Logic ===
    hamburgerBtn.addEventListener('click', () => {
        sidenav.style.width = '250px';
    });

    closeBtn.addEventListener('click', () => {
        sidenav.style.width = '0';
    });
    
    // Close sidenav if user clicks outside of it
    window.addEventListener('click', (event) => {
        if (!sidenav.contains(event.target) && !hamburgerBtn.contains(event.target) && event.target !== hamburgerBtn) {
             if (sidenav.style.width === '250px') {
                 sidenav.style.width = '0';
             }
        }
    });

    // === Initial Load ===
    loadAllNews();
});