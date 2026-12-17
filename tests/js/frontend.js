describe('frontend styles', function() {
	var frame;
	var storedLanguage;

	beforeEach(function() {
		storedLanguage = localStorage.getItem('hotdoc.gi-language');
		frame = document.createElement('iframe');
		frame.style.cssText = 'position:fixed;left:-2000px;width:800px;height:600px;border:0';
	});

	afterEach(function() {
		frame.remove();
		if (storedLanguage === null)
			localStorage.removeItem('hotdoc.gi-language');
		else
			localStorage.setItem('hotdoc.gi-language', storedLanguage);
	});

	function loadFrontend(language, scripts, callback) {
		if (!scripts)
			frame.setAttribute('sandbox', 'allow-same-origin');
		frame.onload = function() {
			callback(frame.contentWindow, frame.contentDocument);
		};
		frame.src = '/base/tests/js/fixtures/frontend.html?gi-language=' + language;
		document.body.appendChild(frame);
	}

	['c', 'python', 'javascript'].forEach(function(language) {
		it('shows only the selected ' + language + ' language', function(done) {
			loadFrontend(language, true, function(window, document) {
				['c', 'python', 'javascript'].forEach(function(candidate) {
					['gi-symbol-', 'gi-lang-'].forEach(function(prefix) {
						var element = document.querySelector('.' + prefix + candidate);
						var display = window.getComputedStyle(element).display;
						if (candidate === language)
							expect(display).toBe(prefix === 'gi-symbol-' ? 'inline' : 'block');
						else
							expect(display).toBe('none');
					});
				});
				done();
			});
		});
	});

	it('shows only C without JavaScript', function(done) {
		loadFrontend('python', false, function(window, document) {
			['gi-symbol-', 'gi-lang-'].forEach(function(prefix) {
				expect(window.getComputedStyle(document.querySelector('.' + prefix + 'c')).display)
					.toBe(prefix === 'gi-symbol-' ? 'inline' : 'block');
				expect(window.getComputedStyle(document.querySelector('.' + prefix + 'python')).display).toBe('none');
				expect(window.getComputedStyle(document.querySelector('.' + prefix + 'javascript')).display).toBe('none');
			});
			done();
		});
	});

	[[800, 0.8], [1100, 0.5], [1400, 0.1666]].forEach(function(testCase) {
		it('uses the intended TOC width at ' + testCase[0] + 'px', function(done) {
			frame.style.width = testCase[0] + 'px';
			loadFrontend('c', true, function(window, document) {
				var width = document.getElementById('toc-column').getBoundingClientRect().width;
				expect(width).toBeCloseTo(window.innerWidth * testCase[1], 0);
				done();
			});
		});
	});

	[800, 1400].forEach(function(width) {
		it('keeps the navbar height consistent with larger theme button padding at ' + width + 'px', function(done) {
			frame.style.width = width + 'px';
			loadFrontend('c', true, function(window, document) {
				var navbar = document.getElementById('topnav');
				var originalHeight = navbar.getBoundingClientRect().height;
				var stylesheet = document.getElementById('theme-stylesheet');
				stylesheet.onload = function() {
					expect(navbar.getBoundingClientRect().height).toBeCloseTo(originalHeight, 0);
					done();
				};
				stylesheet.href = '/base/tests/js/fixtures/padded-frontend.css';
			});
		});
	});

	it('keeps focus visible and the footer close to the content', function(done) {
		loadFrontend('c', true, function(window, document) {
			var link = document.getElementById('focus-link');
			link.focus();
			expect(window.getComputedStyle(link).outlineStyle).not.toBe('none');
			var button = document.getElementById('focus-button');
			button.focus();
			expect(window.getComputedStyle(button).outlineStyle).not.toBe('none');
			var main = document.getElementById('main').getBoundingClientRect();
			var footer = document.getElementById('footer-content').getBoundingClientRect();
			expect(footer.top - main.bottom).toBeLessThan(2);
			done();
		});
	});

	[800, 1400].forEach(function(width) {
		it('places the footer at the viewport bottom on short pages at ' + width + 'px', function(done) {
			frame.style.width = width + 'px';
			loadFrontend('c', true, function(window, document) {
				var navbar = document.getElementById('topnav');
				var footer = document.getElementById('footer');
				[0, 200].forEach(function(height) {
					navbar.style.minHeight = height + 'px';
					expect(footer.getBoundingClientRect().bottom).toBeCloseTo(window.innerHeight, 0);
				});
				done();
			});
		});
	});

	it('keeps the last heading visible when navigating a long page', function(done) {
		loadFrontend('c', true, function(window, document) {
			var heading = document.getElementById('last-heading');
			var spacer = document.createElement('div');
			spacer.style.height = '1200px';
			heading.before(spacer);
			var main = document.getElementById('main').getBoundingClientRect();
			var footer = document.getElementById('footer').getBoundingClientRect();
			expect(footer.top - main.bottom).toBeLessThan(2);
			expect(footer.bottom).toBeGreaterThan(window.innerHeight);
			document.documentElement.style.scrollBehavior = 'auto';
			window.scroll_if_anchor('#last-heading', true);
			var rect = heading.getBoundingClientRect();
			expect(window.scrollY).toBeGreaterThan(0);
			expect(rect.top).toBeGreaterThanOrEqual(document.getElementById('topnav').getBoundingClientRect().bottom);
			expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight);
			done();
		});
	});
});
