document.addEventListener('DOMContentLoaded', function() {
    var listEl = document.getElementById('list');
    var tagEl = document.getElementById('tag');
    var searchInput = document.getElementById('pub-search');
    var statusEl = document.getElementById('pub-search-status');
    var orderRadios = document.querySelectorAll("input[name='order']");
    var venueButtons = document.querySelectorAll('.venue-pill');

    if (!listEl || !tagEl) {
        return;
    }

    var yearListHTML = listEl.innerHTML;
    var yearTagsHTML = tagEl.innerHTML;
    var activeVenue = '';

    function buildTypeView() {
        var temp = document.createElement('div');
        temp.innerHTML = yearListHTML;

        var journals = temp.querySelectorAll("div[class*='Journal']");
        var conferences = temp.querySelectorAll("div[class*='Conference']");
        var phds = temp.querySelectorAll("div[class*='PHD']");

        var journalHTML = '';
        journals.forEach(function(el) { journalHTML += el.outerHTML; });

        var conferenceHTML = '';
        conferences.forEach(function(el) { conferenceHTML += el.outerHTML; });

        var phdHTML = '';
        phds.forEach(function(el) { phdHTML += el.outerHTML; });

        var jHeader = '<div class="container" id="Journal"><div class="col-sm-12"><h2>● Journal Articles</h2></div></div>';
        var cHeader = '<div class="container" id="Conference"><div class="col-sm-12"><h2>● Conference Articles</h2></div></div>';
        var pHeader = '<div class="container" id="PHD"><div class="col-sm-12"><h2>● PhD Theses</h2></div></div>';

        tagEl.innerHTML =
            '<a href="#Preprints">Preprints</a>' +
            '&nbsp;|&nbsp;' +
            '<a href="#Journal">Journal Articles</a>' +
            '&nbsp;|&nbsp;' +
            '<a href="#Conference">Conference Articles</a>' +
            '&nbsp;|&nbsp;' +
            '<a href="#PHD">PhD Theses</a>';

        listEl.innerHTML = jHeader + journalHTML + cHeader + conferenceHTML + pHeader + phdHTML;
    }

    function matchesVenue(pub, venue) {
        if (!venue) {
            return true;
        }
        var bolds = pub.querySelectorAll('b');
        for (var i = 0; i < bolds.length; i++) {
            if (bolds[i].textContent.trim().toUpperCase() === venue.toUpperCase()) {
                return true;
            }
        }
        return false;
    }

    function applyFilter() {
        var rawQuery = searchInput ? searchInput.value.trim() : '';
        var terms = rawQuery ? rawQuery.toLowerCase().split(/\s+/) : [];
        var hasFilter = terms.length > 0 || activeVenue !== '';
        var contentEl = document.querySelector('.content');
        if (!contentEl) {
            return;
        }

        // Filter all publication entries (Preprints + #list)
        var allPubs = contentEl.querySelectorAll('.publication');
        var visibleCount = 0;
        allPubs.forEach(function(pub) {
            var text = pub.textContent.toLowerCase();
            var textMatch = terms.every(function(term) {
                return text.indexOf(term) !== -1;
            });
            var venueMatch = matchesVenue(pub, activeVenue);
            var match = textMatch && venueMatch;
            pub.style.display = match ? '' : 'none';
            if (match) {
                visibleCount++;
            }
        });

        // Hide section headers that have no visible publications beneath them
        var sectionHeaders = contentEl.querySelectorAll('#Preprints, #list > .container[id]');
        sectionHeaders.forEach(function(header) {
            var hasVisible = false;
            var sibling = header.nextElementSibling;
            while (sibling && !sibling.matches('.container[id]') && sibling.id !== 'list') {
                if (sibling.classList.contains('publication') && sibling.style.display !== 'none') {
                    hasVisible = true;
                    break;
                }
                sibling = sibling.nextElementSibling;
            }
            header.style.display = (!hasFilter || hasVisible) ? '' : 'none';
        });

        if (statusEl) {
            if (!hasFilter) {
                statusEl.textContent = '';
            } else {
                statusEl.textContent = 'Showing ' + visibleCount + ' of ' + allPubs.length + ' publications';
            }
        }
    }

    orderRadios.forEach(function(radio) {
        radio.addEventListener('change', function() {
            if (this.value === 'type') {
                buildTypeView();
            } else {
                tagEl.innerHTML = yearTagsHTML;
                listEl.innerHTML = yearListHTML;
            }
            applyFilter();
        });
    });

    venueButtons.forEach(function(btn) {
        btn.addEventListener('click', function() {
            var selected = this.getAttribute('data-venue') || '';
            activeVenue = (activeVenue === selected && selected !== '') ? '' : selected;
            venueButtons.forEach(function(b) {
                var isActive = (b.getAttribute('data-venue') || '') === activeVenue;
                b.classList.toggle('is-active', isActive);
                b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            });
            applyFilter();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', applyFilter);
    }
});
