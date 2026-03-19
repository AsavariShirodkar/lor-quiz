import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import "./Landing.css";

function Landing() {
    const navigate = useNavigate();
    useEffect(() => {

    // 1. PHASE SCROLL REVEAL & SPINE TRACKING
    const phaseBlocks = document.querySelectorAll('.phase-block');
    const spineNodes = document.querySelectorAll('.spine-node');

    const phaseObserverOptions = {
        threshold: 0.4, // Trigger when 40% of the block is visible
        rootMargin: '0px 0px -10% 0px'
    };

    const phaseObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add visible class for animation
                entry.target.classList.add('is-visible');

                // Update spine nodes
                const phaseNum = entry.target.id.split('-')[1]; // e.g., "01"
                updateSpineNodes(parseInt(phaseNum));
            }
        });
    }, phaseObserverOptions);

    phaseBlocks.forEach(block => phaseObserver.observe(block));

    function updateSpineNodes(activePhase : number) {
        spineNodes.forEach(node => {
            const nodePhase = parseInt(node.getAttribute('data-phase') || "0");
            if (nodePhase === activePhase) {
                node.classList.add('active');
            } else {
                node.classList.remove('active');
            }
        });
    }

    // 2. SMOOTH SCROLL FOR SKIP LINK
    const skipLink = document.querySelector('.phases-skip-link');
    if (skipLink) {
        skipLink.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = skipLink.getAttribute('href');
            if (targetId) {
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
                });
            }
            }
        });
    }

    // 3. HEADER DROPDOWN TOGGLE (Optional Click Support)
    // The CSS already handles hover, but we can add touch support here if needed.

    // 4. REALITY SIMULATOR LOGIC
    const simulatorSection = document.querySelector('.simulator-section');
    const simBtns = document.querySelectorAll('.sim-btn');
    const responseArea = document.getElementById('sim-response') as HTMLInputElement | null;
    const responseText = responseArea?.querySelector('.response-text');

    if (simulatorSection) {
        const simObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                }
            });
        }, { threshold: 0.2 });
        simObserver.observe(simulatorSection);
    }

    simBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove selected class from all buttons
            simBtns.forEach(b => b.classList.remove('selected'));
            // Add to clicked button
            btn.classList.add('selected');

            // Fade out current response if visible
            responseArea?.classList.remove('is-visible');

            setTimeout(() => {
                // Set new text
                if (responseText) {
                    responseText.textContent = btn.getAttribute('data-response') || "";
                }
                // Fade in
                responseArea?.classList.add('is-visible');
            }, 300);
        });
    });

    // 5. SENIOR PANEL SCROLL REVEAL
    const seniorSection = document.querySelector('.senior-panel-section');
    if (seniorSection) {
        const seniorObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                }
            });
        }, {
            threshold: 0.15
        });
        seniorObserver.observe(seniorSection);
    }

    // 6. TRACK MODE SELECTION (Updates Senior Panel Atmosphere)
    const modeRadios = document.querySelectorAll('input[name="system-mode"]');
    const updateSeniorTrack = (val:string) => {
        if (seniorSection) {
            // Map UI mode to background atmosphere track
            const mapping = {
                'analytical': 'structured',
                'balanced': 'logical',
                'creative': 'creative'
            };
            seniorSection.setAttribute(
                'data-track',
                mapping[val as keyof typeof mapping] || 'logical'
            );
        }
    };

    modeRadios.forEach(radio => {
        radio.addEventListener('change', (e:any) => {
            updateSeniorTrack(e.target.value);
        });
    });

    // Initialize senior panel track based on current selection
    const initialMode = document.querySelector('input[name="system-mode"]:checked') as HTMLInputElement | null;
    if (initialMode) {
        updateSeniorTrack(initialMode.value);
    }

    // 7. FOOTER SCROLL REVEAL
    const footer = document.querySelector('.site-footer');
    if (footer) {
        const footerObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                }
            });
        }, {
            threshold: 0.1
        });
        footerObserver.observe(footer);
    }

    }, []);

    return (
        <div>
                {/* HEADER */}
        <header className="site-header" id="site-header">
            <div className="header-inner">
                <a href="#" className="logo" id="logo">
                    <span className="logo-bracket">&gt;</span> Fitry
                </a>
                <nav className="nav" id="nav">
                    <div className="nav-item dropdown">
                        <a href="#course" className="nav-link dropdown-toggle" id="nav-course">
                            Courses
                            <span className="dropdown-arrow"></span>
                        </a>
                        <div className="dropdown-menu">
                            <a href="#cpp" className="dropdown-item">C++</a>
                            <a href="#python" className="dropdown-item">Python</a>
                            <a href="#javascript" className="dropdown-item">Javascript</a>
                        </div>
                    </div>
                    <a href="#about" className="nav-link" id="nav-about">About</a>
                    <a href="#contact" className="nav-link" id="nav-contact">Contact</a>
                    <button className="nav-cta" onClick={() => navigate("/login")}>Log In</button>
                </nav>
            </div>
        </header>

        {/* HERO */}
        <main>
            <section className="hero" id="hero">

                {/* Background image */}
                <img src="img1.png" alt="Cozy retro gaming café at night" className="hero-bg" id="hero-bg" />

                {/* CRT screen effects layered on top of the image */}
                <div className="crt-scanlines" aria-hidden="true"></div>
                <div className="crt-reflection" aria-hidden="true"></div>

                {/* Dust particles */}
                <div className="dust" aria-hidden="true">
                    <span className="dust-p"></span>
                    <span className="dust-p"></span>
                    <span className="dust-p"></span>
                    <span className="dust-p"></span>
                    <span className="dust-p"></span>
                    <span className="dust-p"></span>
                    <span className="dust-p"></span>
                    <span className="dust-p"></span>
                </div>

                {/* Directional overlays */}
                <div className="hero-overlay-left" aria-hidden="true"></div>
                <div className="hero-overlay-bottom" aria-hidden="true"></div>
                <div className="hero-overlay-vignette" aria-hidden="true"></div>
                <div className="hero-warm-glow" aria-hidden="true"></div>


                {/* Hero content – left aligned */}
                <div className="hero-content" id="hero-content">

                    {/* Terminal-style eyebrow */}
                    <p className="hero-eyebrow" id="hero-eyebrow">
                        <span className="eyebrow-prompt">&gt;</span> tech discovery platform
                    </p>

                    {/* Radial gradient sits behind the headline */}
                    <div className="headline-glow" aria-hidden="true"></div>

                    <h1 className="hero-title" id="hero-title">
                        You're not late
                        <br />
                        <span className="hero-title-accent">You're just starting</span>
                    </h1>

                    <p className="hero-sub" id="hero-sub">
                        Explore C++, Python, and JavaScript the right way —
                        before committing months to the wrong path.
                    </p>

                    <div className="hero-actions" id="hero-actions">
                        <a href="#enter" className="btn btn-primary" id="hero-cta">
                            <span className="btn-icon">☕</span>
                            Enter the Café
                        </a>
                        <a href="#smarter-way" className="btn btn-ghost" id="hero-how">
                            How It Works
                            <span className="btn-arrow">→</span>
                        </a>
                    </div>

                    <p className="hero-note">
                        {/* <span className="note-dot">●</span> */}
                        No experience needed &nbsp;·&nbsp; Free to start
                    </p>

                </div>
            </section>

            {/* SMARTER WAY SECTION */}
            <section className="phases-section" id="smarter-way">
                {/* Atmospheric Backgrounds */}
                <div className="phases-bg-glow" aria-hidden="true"></div>
                <div className="phases-noise" aria-hidden="true"></div>
                <div className="phases-grid-bg" aria-hidden="true"></div>

                <div className="phases-container">
                    <header className="phases-header">
                        <h2 className="phases-title">A Smarter Way to Begin</h2>
                        <p className="phases-subtext">Before you commit months to a path, experience what it actually feels
                            like.</p>
                        <div className="phases-header-divider"></div>
                        <a href="#phase-02" className="phases-skip-link">
                            Already confident? Skip to the starter experience <span className="skip-arrow">→</span>
                        </a>
                    </header>

                    <div className="phases-layout">
                        {/* Left Column: Vertical Spine */}
                        <aside className="phases-spine-col" aria-hidden="true">
                            <div className="spine-line"></div>
                            <div className="spine-nodes">
                                <div className="spine-node active" data-phase="1">01</div>
                                <div className="spine-node" data-phase="2">02</div>
                                <div className="spine-node" data-phase="3">03</div>
                                <div className="spine-node" data-phase="4">04</div>
                            </div>
                        </aside>

                        {/* Right Column: Content Blocks */}
                        <div className="phases-content-col">
                            {/* Phase 01 */}
                            <div className="phase-block" id="phase-01">
                                <div className="phase-bg-num">01</div>
                                <div className="phase-inner">
                                    <span className="phase-tag">No popularity bias</span>
                                    <h3 className="phase-title">Discover Your Inclination</h3>
                                    <p className="phase-desc">Answer 8–10 focused questions. Rule-based scoring suggests two
                                        tracks aligned with how you think.</p>
                                    <ul className="phase-bullets">
                                        <li><span className="bullet-dot"></span> How you approach problems</li>
                                        <li><span className="bullet-dot"></span> What energizes you</li>
                                        <li><span className="bullet-dot"></span> How you handle ambiguity</li>
                                    </ul>
                                </div>
                            </div>

                            {/* Phase 02 */}
                            <div className="phase-block" id="phase-02">
                                <div className="phase-bg-num">02</div>
                                <div className="phase-inner">
                                    <span className="phase-tag">Reality check included</span>
                                    <h3 className="phase-title">Try Before You Commit</h3>
                                    <p className="phase-desc">Complete one real micro-task and read three honest senior
                                        insights.</p>
                                    <ul className="phase-bullets">
                                        <li><span className="bullet-dot"></span> Real beginner exercise</li>
                                        <li><span className="bullet-dot"></span> Honest reflections</li>
                                        <li><span className="bullet-dot"></span> No curated success stories</li>
                                    </ul>
                                </div>
                            </div>

                            {/* Phase 03 */}
                            <div className="phase-block" id="phase-03">
                                <div className="phase-bg-num">03</div>
                                <div className="phase-inner">
                                    <span className="phase-tag">Safe experimentation</span>
                                    <h3 className="phase-title">Experience Beginner Friction</h3>
                                    <p className="phase-desc">Interact with realistic beginner struggles in a safe environment.
                                    </p>
                                    <ul className="phase-bullets">
                                        <li><span className="bullet-dot"></span> Static real-world scenarios</li>
                                        <li><span className="bullet-dot"></span> Multiple-choice reactions</li>
                                        <li><span className="bullet-dot"></span> Immediate reflection text</li>
                                    </ul>
                                </div>
                            </div>

                            {/* Phase 04 */}
                            <div className="phase-block" id="phase-04">
                                <div className="phase-bg-num">04</div>
                                <div className="phase-inner">
                                    <span className="phase-tag">No pressure. No guilt.</span>
                                    <h3 className="phase-title">Reflect Before You Decide</h3>
                                    <p className="phase-desc">Choose how the experience felt and understand what that means.</p>
                                    <ul className="phase-bullets">
                                        <li><span className="bullet-dot"></span> Liked it</li>
                                        <li><span className="bullet-dot"></span> Hard but interesting</li>
                                        <li><span className="bullet-dot"></span> Not for me</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SYSTEM SECTION */}
            <section className="system-section" id="system">
                {/* Atmospheric Layers */}
                <div className="system-lights" aria-hidden="true">
                    <div className="light-orb orb-green-1"></div>
                    <div className="light-orb orb-green-2"></div>
                    <div className="light-orb orb-orange-1"></div>
                    <div className="light-orb orb-orange-2"></div>
                </div>


                <div className="system-warm-echo" aria-hidden="true"></div>
                <div className="system-grid-bg" aria-hidden="true"></div>
                <div className="system-ambient-glow" aria-hidden="true"></div>

                <div className="system-content">
                    <div className="heading-glow" aria-hidden="true"></div>
                    <div className="terminal-line" aria-hidden="true"></div>
                    <p className="system-label" id="system-label">
                        <span className="system-caret" aria-hidden="true">&gt;</span> choose your path
                    </p>
                    <h2 className="system-headline" id="system-title">Not sure where to begin?</h2>
                    <p className="system-subtext" id="system-sub">
                        You don't need to commit yet. Start by understanding what fits you.
                    </p>

                    {/* Terminal Strip */}
                    <div className="terminal-strip">
                        <div className="strip-msg">
                            &gt; analyzing preferences... &nbsp;&nbsp; &gt; generating potential paths... &nbsp;&nbsp; &gt;
                            system ready &nbsp;&nbsp; &gt; optimization complete... &nbsp;&nbsp; &gt; analyzing
                            preferences... &nbsp;&nbsp; &gt; generating potential paths... &nbsp;&nbsp; &gt; system ready
                            &nbsp;&nbsp; &gt; optimization complete...
                        </div>
                    </div>

                    {/* Mode Toggle */}
                    <div className="system-toggle-root">
                        <div className="system-toggle" id="mode-selector">
                            <input type="radio" name="system-mode" id="mode-analytical" value="analytical"/>
                            <label htmlFor="mode-analytical">Analytical</label>

                            <input type="radio" name="system-mode" id="mode-balanced" value="balanced" defaultChecked/>
                            <label htmlFor="mode-balanced">Balanced</label>

                            <input type="radio" name="system-mode" id="mode-creative" value="creative"/>
                            <label htmlFor="mode-creative">Creative</label>

                            <div className="toggle-track" aria-hidden="true"></div>
                        </div>
                    </div>

                    <div className="system-grid" id="system-grid">
                        {/* Card 1 */}
                        <div className="system-card" id="card-structured">
                            <div className="card-glow" aria-hidden="true"></div>
                            <div className="system-icon">⚙️</div>
                            <h3>Structured Thinker</h3>
                            <p>You enjoy systems, control, and understanding how things work from the ground up. Perfect for
                                those who love logic and structure.</p>
                            <div className="system-suggestion">&gt; Suggested: C++</div>
                        </div>

                        {/* Card 2 */}
                        <div className="system-card" id="card-logical">
                            <div className="card-glow" aria-hidden="true"></div>
                            <div className="system-icon">🧩</div>
                            <h3>Logical Builder</h3>
                            <p>You value clarity, problem-solving, and efficiency. You like taking components and assembling
                                them into powerful solutions.</p>
                            <div className="system-suggestion">&gt; Suggested: Python</div>
                        </div>

                        {/* Card 3 */}
                        <div className="system-card" id="card-interactive">
                            <div className="card-glow" aria-hidden="true"></div>
                            <div className="system-icon">🎨</div>
                            <h3>Interactive Creator</h3>
                            <p>You thrive on creativity and visual feedback. You want to build experiences that people can
                                see, touch, and interact with instantly.</p>
                            <div className="system-suggestion">&gt; Suggested: JavaScript</div>
                        </div>
                    </div>

                    {/* Progression Indicator */}
                    <div className="system-progression" id="system-progression">
                        <div className="prog-step" data-step="discover">Discover</div>
                        <div className="prog-line"></div>
                        <div className="prog-step" data-step="learn">Learn</div>
                        <div className="prog-line"></div>
                        <div className="prog-step" data-step="build">Build</div>
                        <div className="prog-line"></div>
                        <div className="prog-step" data-step="deploy">Deploy</div>
                    </div>


                </div>
            </section>

            {/* SIMULATOR SECTION */}
            <section className="simulator-section" id="simulator">
                <div className="simulator-container">
                    <header className="simulator-header">
                        <h2 className="simulator-title">Try the Reality Simulator</h2>
                        <p className="simulator-subtext">See how you respond when things don't go perfectly.</p>
                    </header>

                    <div className="simulator-card">
                        <div className="simulator-scenario">
                            <p>“You're following a tutorial, but your output doesn't match the result shown.”</p>
                        </div>
                        <div className="simulator-options">
                            <button className="sim-btn"
                                data-response="Beginners who debug step-by-step often feel slower at first — but gain deep confidence over time.">Try
                                debugging step-by-step</button>
                            <button className="sim-btn"
                                data-response="The ability to find answers independently is one of the most valuable skills in modern engineering.">Search
                                online for the issue</button>
                            <button className="sim-btn"
                                data-response="Momentum is crucial, but remember that unresolved gaps can sometimes create frustration later.">Skip
                                this part for now</button>
                            <button className="sim-btn"
                                data-response="Recognizing when your brain needs rest is a sign of high-level professional maturity.">Stop
                                for the day</button>
                        </div>
                        <div className="simulator-response" id="sim-response">
                            <p className="response-text"></p>
                        </div>
                    </div>

                    <footer className="simulator-footer">
                        <p>No scoring. No pressure. Just awareness.</p>
                        <div className="simulator-cta">
                            <button className="quiz-link" onClick={() => navigate("/quiz")}>Take the Quiz</button>
                        </div>
                    </footer>
                </div>
            </section>

            {/* SENIOR REALITY PANEL SECTION */}
            <section className="senior-panel-section" id="seniors">
                {/* Atmospheric Layers */}
                <div className="senior-bg-glow" aria-hidden="true"></div>
                <div className="senior-noise" aria-hidden="true"></div>
                <div className="senior-vignette" aria-hidden="true"></div>

                <div className="senior-container">
                    <div className="senior-header">
                        <p className="senior-micro-label">
                            <span className="label-prompt"></span> from those ahead of you
                        </p>
                        <h2 className="senior-title">What seniors wish they knew earlier.</h2>
                        <p className="senior-subtext">Advice from people who started exactly where you are.</p>
                    </div>

                    <div className="senior-cards">
                        {/* Arjun Mehta */}
                        <div className="senior-card">
                            <div className="senior-card-header">
                                <span className="senior-name">Arjun Mehta</span>
                                <span className="senior-role">Senior Frontend Engineer · 6 years</span>
                            </div>
                            <div className="senior-card-divider"></div>
                            <p className="senior-quote">
                                “I almost quit in my first month because nothing worked like tutorials showed. Debugging
                                confusion is the first real skill you learn.”
                            </p>
                        </div>

                        {/* Maya Thompson */}
                        <div className="senior-card">
                            <div className="senior-card-header">
                                <span className="senior-name">Maya Thompson</span>
                                <span className="senior-role">Backend Engineer · 8 years</span>
                            </div>
                            <div className="senior-card-divider"></div>
                            <p className="senior-quote">
                                “The early frustration isn't a signal to stop. It's proof your brain is adapting. The
                                people
                                who succeed just stayed curious longer.”
                            </p>
                        </div>

                        {/* Daniel Okafor */}
                        <div className="senior-card">
                            <div className="senior-card-header">
                                <span className="senior-name">Daniel Okafor</span>
                                <span className="senior-role">Product Engineer · 5 years</span>
                            </div>
                            <div className="senior-card-divider"></div>
                            <p className="senior-quote">
                                “I didn't feel confident for two years. Even now I Google daily. Confidence comes from
                                surviving confusion — not avoiding it.”
                            </p>
                        </div>
                    </div>

                    <div className="senior-cta-block">
                        <h3 className="cta-title">If you're still here, that says something.</h3>
                        <p className="cta-subtitle">You don't need certainty. You need direction.</p>
                        <div className="cta-buttons">
                            <a href="#path" className="btn btn-primary">Start your path</a>
                            <a href="#simulator" className="btn btn-ghost">Explore again</a>
                        </div>
                    </div>
                </div>
            </section>

            {/* FOOTER SECTION (REDESIGNED) */}
            <footer className="site-footer" id="footer">
                <div className="footer-vignette" aria-hidden="true"></div>
                <div className="footer-scanlines" aria-hidden="true"></div>

                <div className="footer-container">
                    <div className="footer-grid">
                        {/* Column 1: Brand */}
                        <div className="footer-brand">
                            <a href="#" className="footer-brand-logo">
                                <span className="logo-bracket"></span> Fitry
                            </a>
                            <p className="footer-mission-text">Helping beginners explore tech without pressure.</p>
                        </div>

                        {/* Column 2: Navigation */}
                        <div>
                            <h4 className="footer-section-title">Navigation</h4>
                            <ul className="footer-link-list">
                                <li><a href="#system">Explore Paths</a></li>
                                <li><a href="#simulator">Reality Simulator</a></li>
                                <li><a href="#phases">Starter Tasks</a></li>
                                <li><a href="#about">About</a></li>
                                <li><a href="#faq">FAQ</a></li>
                            </ul>
                        </div>

                        {/* Column 3: Community & Legal */}
                        <div>
                            <h4 className="footer-section-title">Community</h4>
                            <ul className="footer-link-list">
                                <li><a href="#discord">Discord</a></li>
                                <li><a href="#contact">Contact</a></li>
                                <li><a href="#privacy">Privacy</a></li>
                                <li><a href="#terms">Terms</a></li>
                            </ul>
                        </div>
                    </div>

                    <hr className="footer-hr" aria-hidden="true"/>

                    <div className="footer-bottom">
                        <p className="footer-human-note">“Learning is messy. That's normal.”</p>
                        <p className="footer-copyright">&copy; 2026 Fitry</p>
                    </div>
                </div>
            </footer>
        </main>
        </div>
  );
}

export default Landing;
