describe('table of contents', function() {
	var nav;
	var scope;

	beforeEach(function() {
		nav = document.createElement('nav');
		scope = document.createElement('main');
		document.body.appendChild(nav);
		document.body.appendChild(scope);
	});

	afterEach(function() {
		nav.remove();
		scope.remove();
	});

	it('builds nested links and skips excluded headings', function() {
		scope.innerHTML = [
			'<h1>Overview</h1>',
			'<h2 data-toc-text="Custom title">Details</h2>',
			'<h3 data-toc-skip>Excluded</h3>',
			'<h3>Deep detail</h3>'
		].join('');

		HotdocToc.initialize({nav: nav, scope: scope, depth: 3});

		var links = nav.querySelectorAll('.nav-link');
		expect(links.length).toBe(3);
		expect(links[1].textContent).toBe('Custom title');
		expect(links[1].nextElementSibling.className).toBe('nav');
		expect(scope.querySelector('h1').id).toBe('overview');
		expect(scope.querySelector('h2').id).toBe('details');
		expect(scope.querySelector('h3[data-toc-skip]').id).toBe('');
	});

	it('creates distinct IDs for headings with the same text', function() {
		scope.innerHTML = '<h1>Repeated title</h1><h1>Repeated title</h1>';

		HotdocToc.initialize({nav: nav, scope: scope, depth: 3});

		expect(scope.querySelectorAll('h1')[0].id).toBe('repeated-title');
		expect(scope.querySelectorAll('h1')[1].id).toBe('repeated-title-1');
	});
});
