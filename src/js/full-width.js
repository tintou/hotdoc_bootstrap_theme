document.addEventListener('DOMContentLoaded', function() {
	setupFilters();

	var body = document.body;
	var content = document.getElementById('body');

	content.addEventListener('click', function() {
		body.classList.remove('toc-expanded', 'sitenav-expanded');
	});

	document.getElementById('sidenav-toggle').addEventListener('click', function(event) {
		event.stopPropagation();
		body.classList.remove('toc-expanded');
		body.classList.toggle('sitenav-expanded');
	});

	document.getElementById('toc-toggle').addEventListener('click', function(event) {
		event.stopPropagation();
		body.classList.remove('sitenav-expanded');
		body.classList.toggle('toc-expanded');
	});

	var main = document.getElementById('main');
	var swipeStart = null;
	main.addEventListener('touchstart', function(event) {
		if (event.touches.length !== 1 || event.target.closest('button, input, select, textarea, a, .noSwipe, pre')) {
			swipeStart = null;
			return;
		}
		swipeStart = {x: event.touches[0].clientX, y: event.touches[0].clientY};
	}, {passive: true});

	main.addEventListener('touchend', function(event) {
		if (!swipeStart || event.changedTouches.length !== 1) {
			return;
		}
		var deltaX = event.changedTouches[0].clientX - swipeStart.x;
		var deltaY = event.changedTouches[0].clientY - swipeStart.y;
		swipeStart = null;
		if (Math.abs(deltaX) < 75 || Math.abs(deltaX) < Math.abs(deltaY)) {
			return;
		}

		if (deltaX > 0) {
			if (body.classList.contains('toc-expanded')) {
				body.classList.remove('toc-expanded');
			} else {
				body.classList.add('sitenav-expanded');
			}
		} else if (body.classList.contains('sitenav-expanded')) {
			body.classList.remove('sitenav-expanded');
		} else {
			body.classList.add('toc-expanded');
		}
	}, {passive: true});

    /* Communicate context to our navigation iframe.
     *
     * As it may get loaded before or after us, we communicate
     * it too upon reception of a sitenav-status ready message.
     */
    const frame = document.getElementById('sitenav-frame');
    if (!frame) {
		return;
	}

	function unfoldNavigation() {
		let msg = {"hotdoc/sitenav-action": "unfold"};
		Object.assign(msg, utils.hd_context);
		frame.contentWindow.postMessage(msg, '*');
	}

	unfoldNavigation();
	window.addEventListener('message', function(event) {
		if (event.data["hotdoc/sitenav-status"] == "ready") {
			unfoldNavigation();
		}
	});
});
