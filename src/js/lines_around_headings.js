function add_section_headings_class() {
	var headings = document.querySelectorAll("h1");

	if (headings.length < 2)
		headings = document.querySelectorAll("h2:not(.symbol_section)");

	if (headings.length > 1)
		headings.forEach(function(heading) {
			heading.classList.add("section_headings");
		});
	else
		headings.forEach(function(heading) {
			heading.setAttribute("data-toc-skip", "true");
		});
}

document.addEventListener('DOMContentLoaded', function() {
	add_section_headings_class();
});
