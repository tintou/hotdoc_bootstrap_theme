var hd_language_switching = hd_language_switching || {};

hd_language_switching.item_template = [
	'<li><a class="dropdown-item" href="{{{root}}}{{{project_url_path}}}{{{basename}}}?gi-language={{{language}}}">',
	'{{language}}',
	'</a>',
	'</li>'].join('\n');

hd_language_switching.list_template = [
	'<li class="nav-item dropdown">',
	'<button type="button" class="nav-link dropdown-toggle" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">',
	'Language ',
	'</button>',
	'<ul class="dropdown-menu">',
	'{{#items}}',
	'{{{.}}}',
	'{{/items}}',
	'</ul>',
	'</li>'].join('\n');

document.addEventListener('DOMContentLoaded', function() {
	if (utils.hd_context.gi_languages.length) {
		var list_data = {'items': []}
		for (var i = 0; i < utils.hd_context.gi_languages.length; i++) {
			var language = utils.hd_context.gi_languages[i];
			list_data.items.push(Mustache.to_html(
						hd_language_switching.item_template, {
							'root': utils.hd_context.hd_root,
							'project_url_path': utils.hd_context.project_url_path,
							'language': language,
							'basename': utils.hd_context.hd_basename,
						}));
		}

		var widget = Mustache.to_html(
				hd_language_switching.list_template,
				list_data);

		document.getElementById('menu').insertAdjacentHTML('beforeend', widget);
	}

  if (utils.hd_context.gi_language != 'c') {
    document.querySelectorAll("#main a").forEach(function(link) {
      var translated_href = link.getAttribute("data-gi-href-" + utils.hd_context.gi_language);
      if (translated_href != undefined) {
        link.setAttribute("href", translated_href);
      }
      var translated_title = link.getAttribute("data-gi-title-" + utils.hd_context.gi_language);
      if (translated_title != undefined) {
        link.textContent = translated_title;
      }
    });
  }

  if (utils.hd_context.extension == 'gst-extension') {
    if (utils.hd_context.gi_language != 'c') {
      document.querySelectorAll(".pointer-token").forEach(function(element) {
        element.style.display = "none";
      });
    }
  }

  for (var i = 0; i < utils.hd_context.gi_languages.length; i++) {
    if (utils.hd_context.gi_language == utils.hd_context.gi_languages[i]) {
      document.querySelectorAll(".gi-symbol-" + utils.hd_context.gi_languages[i]).forEach(function(element) {
        element.classList.add("gi-selected");
        element.style.display = "";
      });
      if (utils.hd_context.extension == 'gst-extension')
        document.querySelectorAll("." + utils.hd_context.gi_languages[i] + "-prototype").forEach(function(element) {
          element.style.display = "";
        });
    } else {
      document.querySelectorAll(".gi-symbol-" + utils.hd_context.gi_languages[i]).forEach(function(element) {
        element.classList.remove("gi-selected");
        element.style.display = "none";
      });
      if (utils.hd_context.extension == 'gst-extension')
        document.querySelectorAll("." + utils.hd_context.gi_languages[i] + "-prototype").forEach(function(element) {
          element.style.display = "none";
        });
    }
  }

  for (var i = 0; i < utils.hd_context.gi_languages.length; i++) {
    if (utils.hd_context.gi_language != utils.hd_context.gi_languages[i]) {
      document.querySelectorAll(".gi-lang-" + utils.hd_context.gi_languages[i]).forEach(function(element) {
        element.classList.remove("gi-selected");
        element.style.display = "none";
      });
    }
  }

  for (var i = 0; i < utils.hd_context.gi_languages.length; i++) {
    if (utils.hd_context.gi_language == utils.hd_context.gi_languages[i]) {
      document.querySelectorAll(".gi-lang-" + utils.hd_context.gi_languages[i]).forEach(function(element) {
        element.classList.add("gi-selected");
        element.style.display = "";
      });
    }
  }
});
