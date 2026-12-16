describe('core index', function() {
	var hd_context;
	var page;

	beforeEach(function () {
		localStorage.removeItem('hotdoc.gi-language');
		page = document.getElementById('page-wrapper');
		page.dataset.extension = 'core';
		page.dataset.hotdocProject = 'snippets';
		page.dataset.hotdocRef = 'index.html';
		page.dataset.hotdocInToplevel = 'False';
		page.removeAttribute('data-hotdoc-meta-gi-languages');
		hd_context = new utils.HDContext('http://test.com/doc/snippets/index.html');
	});

	it('Testing extension', function() {
		expect(hd_context.extension).toBe('core');
	});

	it('Testing hotdoc basename', function() {
		expect(hd_context.hd_basename).toBe('index.html');
	});

	it('Testing hotdoc root', function() {
		expect(hd_context.hd_root).toBe('http://test.com/doc/');
		hd_context = new utils.HDContext('http://test.com/doc/snippets/index.html#foo');
		expect(hd_context.hd_root).toBe('http://test.com/doc/');
	});

});

describe('gi index', function() {
	var hd_context;
	var page;

	beforeEach(function () {
		localStorage.removeItem('hotdoc.gi-language');
		page = document.getElementById('page-wrapper');
		page.dataset.extension = 'gi-extension';
		page.dataset.hotdocProject = 'snippets';
		page.dataset.hotdocRef = 'gi-index.html';
		page.dataset.hotdocInToplevel = 'False';
		page.setAttribute('data-hotdoc-meta-gi-languages', "['c', 'python', 'javascript']");
		hd_context = new utils.HDContext('http://test.com/doc/snippets/gi-index.html');
	});

	it('Testing extension', function() {
		expect(hd_context.extension).toBe('gi-extension');
	});

	it('Testing language', function() {
		expect(hd_context.gi_language).toBe('c');
		expect(hd_context.gi_languages).toEqual(['c', 'python', 'javascript']);
	});

	it('Testing hotdoc root', function() {
		expect(hd_context.hd_root).toBe('http://test.com/doc/');
	});

});

describe('misc utils', function() {
	it('Testing uri in same page', function() {
		parsedUri = utils.parseUri('http://test.com/doc/index.html');
		expect(utils.uri_is_in_page(parsedUri, 'http://test.com/doc/index.html')).toBe(true);
		expect(utils.uri_is_in_page(parsedUri, 'index.html')).toBe(true);
		expect(utils.uri_is_in_page(parsedUri, 'index.html#foo')).toBe(true);
		expect(utils.uri_is_in_page(parsedUri, '#foo')).toBe(true);
		expect(utils.uri_is_in_page(parsedUri, 'http://test2.com/doc/index.html#foo')).toBe(false);
		expect(utils.uri_is_in_page(parsedUri, 'http://test.com/doc2/index.html#foo')).toBe(false);
		expect(utils.uri_is_in_page(parsedUri, 'index2.html#foo')).toBe(false);
	});
});
