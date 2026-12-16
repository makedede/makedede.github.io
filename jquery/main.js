document.addEventListener('DOMContentLoaded', function() {
    var listEl = document.getElementById('list');
    var tagEl = document.getElementById('tag');
    var searchInput = document.getElementById('pub-search');
    var statusEl = document.getElementById('pub-search-status');
    var orderRadios = document.querySelectorAll("input[name='order']");

    if (!listEl || !tagEl) {
        return;
    }

    var yearListHTML = listEl.innerHTML;
    var yearTagsHTML = tagEl.innerHTML;

    function escapeRegExp(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function buildWordStartRegex(str) {
        return new RegExp('(?:^|[^a-z0-9])' + escapeRegExp(str), 'i');
    }

    function buildQueryRegexes(query, normalizedTexts) {
        var words = query.split(' ');
        var regexes = [];
        var i = 0;

        // Greedily keep the longest matching contiguous phrase (e.g. "Xin Chen" + "f")
        // so adding more characters never loosens an already-matched phrase.
        while (i < words.length) {
            var matchedEnd = i + 1;
            for (var end = words.length; end > i; end--) {
                var phrase = words.slice(i, end).join(' ');
                var candidateRe = buildWordStartRegex(phrase);
                if (normalizedTexts.some(function(text) { return candidateRe.test(text); })) {
                    matchedEnd = end;
                    break;
                }
            }
            regexes.push(buildWordStartRegex(words.slice(i, matchedEnd).join(' ')));
            i = matchedEnd;
        }
        return regexes;
    }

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

    function applyFilter() {
        if (!searchInput) {
            return;
        }
        var query = searchInput.value.trim().replace(/\s+/g, ' ');
        var contentEl = document.querySelector('.content');
        if (!contentEl) {
            return;
        }

        var allPubs = Array.prototype.slice.call(contentEl.querySelectorAll('.publication'));
        var normalizedTexts = allPubs.map(function(pub) {
            return pub.textContent.replace(/\s+/g, ' ').trim();
        });

        var queryRegexes = query ? buildQueryRegexes(query, normalizedTexts) : [];
        var visibleCount = 0;

        allPubs.forEach(function(pub, idx) {
            var text = normalizedTexts[idx];
            var match = queryRegexes.every(function(re) {
                return re.test(text);
            });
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
            header.style.display = (!query || hasVisible) ? '' : 'none';
        });

        if (statusEl) {
            if (!query) {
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

    if (searchInput) {
        searchInput.addEventListener('input', applyFilter);
    }
});
