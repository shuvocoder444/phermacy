/* PharmaFlow Edmate UI helpers: mobile sidebar drawer + active scroll */
(function () {
    'use strict';

    function openSidebar() {
        var sidebar = document.querySelector('.sidebar');
        var overlay = document.querySelector('.side-overlay');
        if (sidebar) sidebar.classList.add('active');
        if (overlay) overlay.classList.add('show');
        document.body.classList.add('sidebar-open');
    }

    function closeSidebar() {
        var sidebar = document.querySelector('.sidebar');
        var overlay = document.querySelector('.side-overlay');
        if (sidebar) sidebar.classList.remove('active');
        if (overlay) overlay.classList.remove('show');
        document.body.classList.remove('sidebar-open');
    }

    document.addEventListener('click', function (event) {
        var toggle = event.target.closest('.toggle-btn');
        if (toggle) {
            if (window.matchMedia('(max-width: 1199.98px)').matches) {
                event.preventDefault();
                openSidebar();
            }
            return;
        }
        if (event.target.closest('.sidebar-close-btn')) {
            closeSidebar();
            return;
        }
        if (event.target.closest('.side-overlay')) {
            closeSidebar();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeSidebar();
    });

    function keepActiveVisible() {
        document.querySelectorAll('.pharmacy-sidebar .sidebar-menu-wrapper').forEach(function (nav) {
            var active = nav.querySelector('.sidebar-menu__item.activePage');
            if (!active || nav.clientHeight === 0) return;
            var navRect = nav.getBoundingClientRect();
            var itemRect = active.getBoundingClientRect();
            if (itemRect.bottom > navRect.bottom) {
                nav.scrollTo({ top: nav.scrollTop + itemRect.bottom - navRect.bottom + 12, behavior: 'smooth' });
            } else if (itemRect.top < navRect.top) {
                nav.scrollTo({ top: nav.scrollTop - navRect.top + itemRect.top - 12, behavior: 'smooth' });
            }
        });
    }

    document.addEventListener('DOMContentLoaded', keepActiveVisible);
    document.addEventListener('htmx:afterSettle', function () {
        closeSidebar();
        keepActiveVisible();
    });
})();
