const SAVED_EVENT = 'saved-bookshelf';
const STORAGE_KEY = 'BOOKSHELF_APPS';
const books = []; 


function isStorageExist() {
    if (typeof (Storage) === undefined) {
        alert('Browser Anda tidak mendukung local storage');
        return false;
    }
    return true;
}

function saveData() {
    if (isStorageExist()) {
        const parsed = JSON.stringify(books);
        localStorage.setItem(STORAGE_KEY, parsed);
        document.dispatchEvent(new Event(SAVED_EVENT));
    }
}

function loadDataFromStorage() {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    let data = JSON.parse(serializedData);

    if (data !== null) {
        for (const book of data) {
            books.push(book);
        }
    }

    document.dispatchEvent(new Event('RENDER_BOOK'));
}

function generateBookObject(title, author, year, isComplete) {
    return {
        id: +new Date(), 
        title,
        author,
        year: parseInt(year),
        isComplete
    };
}

function findBookIndex(bookId) {
    for (const index in books) {
        if (books[index].id === bookId) {
            return index;
        }
    }
    return -1;
}


function makeBook(bookObject) {

    const textTitle = document.createElement('h3');
    textTitle.innerText = bookObject.title;
    textTitle.setAttribute('data-testid', 'bookItemTitle');


    const textAuthor = document.createElement('p');
    textAuthor.innerText = `Penulis: ${bookObject.author}`;
    textAuthor.setAttribute('data-testid', 'bookItemAuthor');


    const textYear = document.createElement('p');
    textYear.innerText = `Tahun: ${bookObject.year}`;
    textYear.setAttribute('data-testid', 'bookItemYear');

    const textContainer = document.createElement('div');
    textContainer.append(textTitle, textAuthor, textYear);

    const actionContainer = document.createElement('div');
    actionContainer.classList.add('servis'); 


    const deleteButton = document.createElement('button');
    deleteButton.classList.add('ban-bocor'); 
    deleteButton.innerText = 'Hapus Motor';
    deleteButton.setAttribute('data-testid', 'bookItemDeleteButton'); 
    deleteButton.addEventListener('click', function () {
        removeBook(bookObject.id);
    });
    actionContainer.append(deleteButton);

    let moveButton = document.createElement('button');
    moveButton.classList.add('ganti-oli'); 
    moveButton.setAttribute('data-testid', 'bookItemIsCompleteButton'); 

    if (bookObject.isComplete) {
        moveButton.innerText = 'Pindah ke Rak Supra';
        moveButton.addEventListener('click', function () {
            undoBookFromCompleted(bookObject.id);
        });
    } else {
        moveButton.innerText = 'Pindah ke Rak Ninja';
        moveButton.addEventListener('click', function () {
            addBookToCompleted(bookObject.id);
        });
    }
    actionContainer.prepend(moveButton); 



    const bookItem = document.createElement('div');
    bookItem.classList.add('vespa'); 
    
    bookItem.setAttribute('data-bookid', bookObject.id); 
    

    bookItem.setAttribute('data-testid', 'bookItem'); 
    

    bookItem.append(textContainer, actionContainer);

    return bookItem;
}


function addBook(event) {
    event.preventDefault();
    const title = document.getElementById('inputBookTitle').value;
    const author = document.getElementById('inputBookAuthor').value;
    const year = document.getElementById('inputBookYear').value;
    const isComplete = document.getElementById('inputBookIsComplete').checked;

    const bookObject = generateBookObject(title, author, year, isComplete);
    books.push(bookObject);

    document.dispatchEvent(new Event('RENDER_BOOK'));
    saveData();
    document.getElementById('inputBook').reset();
}

function addBookToCompleted(bookId) {
    const bookIndex = findBookIndex(bookId);

    if (bookIndex !== -1) {
        books[bookIndex].isComplete = true;
        document.dispatchEvent(new Event('RENDER_BOOK'));
        saveData();
    }
}

function undoBookFromCompleted(bookId) {
    const bookIndex = findBookIndex(bookId);

    if (bookIndex !== -1) {
        books[bookIndex].isComplete = false;
        document.dispatchEvent(new Event('RENDER_BOOK'));
        saveData();
    }
}

function removeBook(bookId) {
    const bookIndex = findBookIndex(bookId);

    if (bookIndex !== -1) {
        if(confirm("Apakah Anda yakin ingin menghapus motor ini dari garasi?")) {
            books.splice(bookIndex, 1);
            document.dispatchEvent(new Event('RENDER_BOOK'));
            saveData();
        }
    }
}

function searchBook(event) {
    event.preventDefault();
    const searchKeyword = document.getElementById('searchBookTitle').value.toLowerCase();
    
    document.dispatchEvent(new CustomEvent('RENDER_BOOK', { detail: { keyword: searchKeyword } }));
}



document.addEventListener('DOMContentLoaded', function () {
    const submitForm = document.getElementById('inputBook');
    submitForm.addEventListener('submit', addBook);

    const searchForm = document.getElementById('searchBook');
    searchForm.addEventListener('submit', searchBook);

    if (isStorageExist()) {
        loadDataFromStorage();
    }
});

document.addEventListener('RENDER_BOOK', function (event) {
    const incompleteBookshelfList = document.getElementById('incompleteBookshelfList');
    const completeBookshelfList = document.getElementById('completeBookshelfList');

    incompleteBookshelfList.innerHTML = '';
    completeBookshelfList.innerHTML = '';

    const keyword = event.detail ? event.detail.keyword : '';
    
    const booksToRender = books.filter(book => book.title.toLowerCase().includes(keyword));

    for (const book of booksToRender) {
        const bookElement = makeBook(book);
        if (book.isComplete) {
            completeBookshelfList.append(bookElement);
        } else {
            incompleteBookshelfList.append(bookElement);
        }
    }
});

document.addEventListener(SAVED_EVENT, function () {
    console.log('Data berhasil disimpan ke local storage: ' + localStorage.getItem(STORAGE_KEY));
});