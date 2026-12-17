function update_url() {
  var parsedUri = utils.parseUri(window.location.href);
  var updatedUri = parsedUri['scheme'] + '://' + parsedUri['authority'] + parsedUri['path'];

	if (utils.hd_context.gi_languages.length) {
    updatedUri += "?gi-language=" + utils.hd_context.gi_language;
  }

  if (parsedUri['fragment'] != undefined)
    updatedUri += '#' + parsedUri['fragment'];
  history.replaceState({}, document.title, updatedUri);
}

function scroll_if_anchor(href, initial) {
	var fromTop = document.getElementById('topnav').getBoundingClientRect().height;

	if (href == undefined)
		return;

	var dest = utils.parseUri(href);

	if (utils.uri_is_in_this_page(href)) {
		href = "#" + dest.fragment;
	}

	if(href.indexOf("#") == 0) {
		var targetId;
		try {
			targetId = decodeURIComponent(href.substring(1));
		} catch (error) {
			targetId = href.substring(1);
		}
		var target = document.getElementById(targetId) ||
			document.querySelector('a[name="' + CSS.escape(targetId) + '"]');

		if(target) {
			window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - 3 - fromTop);
			if(!initial && history && "pushState" in history) {
				history.pushState({}, document.title, window.location.pathname + window.location.search + href);
        update_url();
        return false;
			}
    }
  }

  update_url();
}

window.addEventListener('popstate', update_url);
document.addEventListener('DOMContentLoaded', function() {
  scroll_if_anchor(window.location.hash, true);
  document.body.addEventListener('click', function(event) {
    var link = event.target.closest('a[href]');
    if (!link || !document.body.contains(link)) {
      return;
    }

    if (scroll_if_anchor(link.href, false) === false) {
      event.preventDefault();
    }
  });
  window.onhashchange = function() {
    scroll_if_anchor(location.hash, false);
  }
});
