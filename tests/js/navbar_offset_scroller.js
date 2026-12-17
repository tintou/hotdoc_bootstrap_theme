describe('anchor scrolling', function() {
	var target;

	beforeEach(function() {
		target = document.createElement('h2');
		target.id = 'scroll-test-heading';
		document.body.appendChild(target);
		spyOn(target, 'getBoundingClientRect').and.returnValue({top: 250});
		spyOn(window, 'scrollTo');
		spyOn(history, 'replaceState');
	});

	afterEach(function() {
		target.remove();
	});

	it('uses the current navbar height when scrolling to an anchor', function() {
		spyOn(document.getElementById('topnav'), 'getBoundingClientRect')
			.and.returnValues({height: 48}, {height: 96});

		scroll_if_anchor('#scroll-test-heading', true);
		expect(window.scrollTo).toHaveBeenCalledWith(0, 250 + window.scrollY - 3 - 48);

		scroll_if_anchor('#scroll-test-heading', true);
		expect(window.scrollTo).toHaveBeenCalledWith(0, 250 + window.scrollY - 3 - 96);
	});
});
