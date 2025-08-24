document.addEventListener('DOMContentLoaded', async ()=>{
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    const urlObj = new URL(tab.url);
    const cleanUrl = `${urlObj.origin}${urlObj.pathname}`;
    const urlKey = `notes_${btoa(cleanUrl)}`;

    chrome.storage.sync.get([urlKey], function (result) {
        if (result[urlKey]) {
            document.getElementById('notes').value = result[urlKey];
        } else {
            document.getElementById('notes').value = ''; // no notes for this page yet
        }
    });

    document.getElementById('summarizeBtn').addEventListener('click', summarizeText);
    document.getElementById('simplifyBtn').addEventListener('click', simplifyText);
    document.getElementById('bulletsBtn').addEventListener('click', bulletText);
    document.getElementById('saveNotesBtn').addEventListener('click', saveNotes);
    document.getElementById('downloadNotesBtn').addEventListener('click', downloadNotes);
});

async function summarizeText(params) {
    try{
        //getting the active tab user is working on
        const [tab] = await chrome.tabs.query({active:true, currentWindow:true});

        //getting selected text from the tab
        const [{result}] = await chrome.scripting.executeScript({
            target: {tabId: tab.id},
            function:() => window.getSelection().toString()
        });

        if(!result){
            showResult('Please select some text first ');
            return;
        }

        const response = await fetch('http://localhost:8080/api/research/process', {
            method: 'POST',
            headers: {'Content-Type' : 'application/json'},
            body: JSON.stringify({content: result, operation: 'summarize'})
        });
        if(!response.ok){
            throw new Error(`API Error: ${response.status}`);
        }

        const text = await response.text();
        showResult(text.replace(/\n/g, '<br>'));

    }catch(error){
        showResult('Error: ' + error.message);
    }
}
async function simplifyText(params) {
    try{
        //getting the active tab user is working on
        const [tab] = await chrome.tabs.query({active:true, currentWindow:true});

        //getting selected text from the tab
        const [{result}] = await chrome.scripting.executeScript({
            target: {tabId: tab.id},
            function:() => window.getSelection().toString()
        });

        if(!result){
            showResult('Please select some text first ');
            return;
        }

        const response = await fetch('http://localhost:8080/api/research/process', {
            method: 'POST',
            headers: {'Content-Type' : 'application/json'},
            body: JSON.stringify({content: result, operation: 'simplify'})
        });
        if(!response.ok){
            throw new Error(`API Error: ${response.status}`);
        }

        const text = await response.text();
        showResult(text.replace(/\n/g, '<br>'));

    }catch(error){
        showResult('Error: ' + error.message);
    }
}
async function bulletText(params) {
    try{
        //getting the active tab user is working on
        const [tab] = await chrome.tabs.query({active:true, currentWindow:true});

        //getting selected text from the tab
        const [{result}] = await chrome.scripting.executeScript({
            target: {tabId: tab.id},
            function:() => window.getSelection().toString()
        });

        if(!result){
            showResult('Please select some text first ');
            return;
        }

        const response = await fetch('http://localhost:8080/api/research/process', {
            method: 'POST',
            headers: {'Content-Type' : 'application/json'},
            body: JSON.stringify({content: result, operation: 'bullets'})
        });
        if(!response.ok){
            throw new Error(`API Error: ${response.status}`);
        }

        const text = await response.text();
        showResult(text.replace(/\n/g, '<br>'));

    }catch(error){
        showResult('Error: ' + error.message);
    }
}
async function saveNotes(params) {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    // This is the unique key for each tab URL, helps to store notes of each page seperately, also shortened the long URLs by hashing
    const urlObj = new URL(tab.url);
    const cleanUrl = `${urlObj.origin}${urlObj.pathname}`;
    const urlKey = `notes_${btoa(cleanUrl)}`;

    const notes = document.getElementById('notes').value.trim();

    if(!notes){
        alert('No notes to save!');
        return;
    }

    chrome.storage.sync.set({ [urlKey]: notes }, function () {
        alert('Notes saved for this page');
    });
}

function downloadNotes() {
    const notes = document.getElementById('notes').value.trim();
    if (!notes) {
        alert('No notes to download!');
        return;
    }

    const blob = new Blob([notes], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = "ClarifAI_Notes.txt";
    a.click();

    URL.revokeObjectURL(url);
}

function showResult(content) {
    document.getElementById('results').innerHTML = `<div class="result-item"><div class="result-content">${content}</div></div>`
}


