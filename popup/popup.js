document.addEventListener('DOMContentLoaded', () => {
    const powerToggle = document.getElementById('power-toggle');
    const subtitle = document.querySelector('.subtitle');
    const allowlistForm = document.getElementById('allowlist-form');
    const domainInput = document.getElementById('domain-input');
    const allowlistList = document.getElementById('allowlist-list');

    // Load initial state
    chrome.runtime.sendMessage({ action: "getState" }, (response) => {
        if (response) {
            updateToggleState(response.extensionEnabled);
            renderAllowlist(response.allowlist);
        }
    });

    // Handle toggle switch
    powerToggle.addEventListener('change', (e) => {
        const enabled = e.target.checked;
        chrome.runtime.sendMessage({ action: "toggleExtension", enabled: enabled }, (response) => {
            if (response && response.success) {
                updateToggleState(enabled);
            } else {
                // Revert on failure
                e.target.checked = !enabled;
            }
        });
    });

    function updateToggleState(enabled) {
        powerToggle.checked = enabled;
        if (enabled) {
            subtitle.textContent = "Protection is active";
            subtitle.classList.remove('disabled');
        } else {
            subtitle.textContent = "Protection is paused";
            subtitle.classList.add('disabled');
        }
    }

    // Handle form submission for allowlist
    allowlistForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const domain = domainInput.value.trim().toLowerCase();
        
        // Basic domain validation
        const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9](?:\.[a-zA-Z]{2,})+$/;
        if (!domainRegex.test(domain)) {
            alert("Please enter a valid domain (e.g., example.com)");
            return;
        }

        chrome.runtime.sendMessage({ action: "addAllowlist", domain: domain }, (response) => {
            if (response && response.success) {
                domainInput.value = '';
                renderAllowlist(response.allowlist);
            }
        });
    });

    // Handle removing from allowlist
    allowlistList.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-btn')) {
            const domain = e.target.dataset.domain;
            chrome.runtime.sendMessage({ action: "removeAllowlist", domain: domain }, (response) => {
                if (response && response.success) {
                    renderAllowlist(response.allowlist);
                }
            });
        }
    });

    function renderAllowlist(domains) {
        allowlistList.innerHTML = '';
        if (domains.length === 0) {
            const li = document.createElement('li');
            li.textContent = "No allowed domains";
            li.style.justifyContent = "center";
            li.style.color = "var(--text-secondary)";
            li.style.border = "1px dashed var(--border-color)";
            li.style.backgroundColor = "transparent";
            allowlistList.appendChild(li);
            return;
        }

        domains.forEach(domain => {
            const li = document.createElement('li');
            
            const span = document.createElement('span');
            span.textContent = domain;
            
            const btn = document.createElement('button');
            btn.className = 'remove-btn';
            btn.innerHTML = '&times;';
            btn.dataset.domain = domain;
            btn.title = "Remove";

            li.appendChild(span);
            li.appendChild(btn);
            allowlistList.appendChild(li);
        });
    }
});
