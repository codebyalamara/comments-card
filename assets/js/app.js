const cl = console.log

const spinner = document.getElementById('spinner')

const BASE_URL = `https://jsonplaceholder.typicode.com`
const POST_URL = `${BASE_URL}/comments`

const postForm = document.getElementById('postForm')
const titleControl = document.getElementById('title')
const emailControl = document.getElementById('email')
const bodyControl = document.getElementById('body')
const addPostBtn = document.getElementById('addPostBtn')
const updatePostBtn = document.getElementById('updatePostBtn')

let postsArr = []
let updateId = null

function snackbar (msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}

fetchPosts()

function createPostCards(arr) {

    const postContainer = document.getElementById('postContainer')

    let result = ''

    arr.forEach(post => {

        result += `
            <div class="post-card col-md-8 mb-3" id="${post.id}">

                <div class="card h-100">

                    <div class="card-header">
                        <h3>${post.name}</h3>
                    </div>

                    <div class="card-body">

                        <p class="comment-email">
                            ${post.email}
                        </p>

                        <p>
                            ${post.body}
                        </p>

                    </div>

                    <div class="card-footer d-flex justify-content-between">

                        <button
                            onclick="onEdit(this)"
                            class="btn btn-sm btn-outline-info"
                        >
                            Edit
                        </button>

                        <button
                            onclick="onRemove(this)"
                            class="btn btn-sm btn-outline-danger"
                        >
                            Remove
                        </button>

                    </div>

                </div>

            </div>
        `
    })

    postContainer.innerHTML = result
}

function fetchPosts () {

    spinner.classList.remove('d-none')

    let xhr = new XMLHttpRequest()

    xhr.open('GET', POST_URL)

    xhr.send(null)

    xhr.onload = function () {

        if (xhr.status >= 200 && xhr.status <= 299) {

            let data = JSON.parse(xhr.response)

            postsArr = [...data]

            createPostCards(data.reverse())
            spinner.classList.add('d-none')

        } else {
            spinner.classList.add('d-none')
            snackbar('Something went wrong', 'error')
        }
    }
}

function onPostSubmit(eve) {

    eve.preventDefault()

    let POST_OBJ = {
        name: titleControl.value.trim(),
        email: emailControl.value.trim(),
        body: bodyControl.value.trim()
    }

    if (
        POST_OBJ.name === '' ||
        POST_OBJ.email === '' ||
        POST_OBJ.body === ''
    ) {
        snackbar('All fields are required !!!', 'error')
        return
    }

    spinner.classList.remove('d-none')

    let xhr = new XMLHttpRequest()

    xhr.open('POST', POST_URL)

    xhr.setRequestHeader('Content-Type', 'application/json; charset=UTF-8')

    xhr.send(JSON.stringify(POST_OBJ))

    xhr.onload = function () {

        if (xhr.status >= 200 && xhr.status <= 299) {

            let res = JSON.parse(xhr.response)

            res.name = POST_OBJ.name
            res.email = POST_OBJ.email
            res.body = POST_OBJ.body

            postForm.reset()

            let col = document.createElement('div')
            col.className = 'post-card col-md-8 mb-3'
            col.id = res.id

            col.innerHTML = `
                <div class="card h-100">

                    <div class="card-header">
                        <h3>${res.name}</h3>
                    </div>

                    <div class="card-body">
                        <p class="comment-email">${res.email}</p>
                        <p>${res.body}</p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">

                        <button
                            onclick="onEdit(this)"
                            class="btn btn-sm btn-outline-info"
                        >
                            Edit
                        </button>

                        <button
                            onclick="onRemove(this)"
                            class="btn btn-sm btn-outline-danger"
                        >
                            Remove
                        </button>

                    </div>

                </div>
            `

            const postContainer = document.getElementById('postContainer')
            postContainer.prepend(col)

            spinner.classList.add('d-none')
            snackbar(`New comment with id ${res.id} created successfully !!!`, 'success')

        } else {
            spinner.classList.add('d-none')
        }
    }

    xhr.onerror = function () {
        spinner.classList.add('d-none')
    }
}

function onEdit(ele) {

    updateId = ele.closest('.post-card').id

    let EDIT_URL = `${BASE_URL}/comments/${updateId}`

    let xhr = new XMLHttpRequest()

    xhr.open('GET', EDIT_URL)
    xhr.send(null)

    xhr.onload = function () {

        if (xhr.status >= 200 && xhr.status <= 299) {

            let res = JSON.parse(xhr.response)

            titleControl.value = res.name
            emailControl.value = res.email
            bodyControl.value = res.body

            addPostBtn.classList.add('d-none')
            updatePostBtn.classList.remove('d-none')
        }
    }
}

function onUpdatePost() {

    let UPDATE_OBJ = {
        name: titleControl.value.trim(),
        email: emailControl.value.trim(),
        body: bodyControl.value.trim()
    }

    if (
        UPDATE_OBJ.name === '' ||
        UPDATE_OBJ.email === '' ||
        UPDATE_OBJ.body === ''
    ) {
        snackbar('All fields are required !!!', 'error')
        return
    }

    spinner.classList.remove('d-none')

    let UPDATE_URL = `${BASE_URL}/comments/${updateId}`

    let xhr = new XMLHttpRequest()

    xhr.open('PATCH', UPDATE_URL)

    xhr.setRequestHeader('Content-Type', 'application/json; charset=UTF-8')

    xhr.send(JSON.stringify(UPDATE_OBJ))

    xhr.onload = function () {

        if (xhr.status >= 200 && xhr.status <= 299) {

            let card = document.getElementById(updateId)

            card.querySelector('h3').innerHTML = UPDATE_OBJ.name
            card.querySelector('.comment-email').innerHTML = UPDATE_OBJ.email
            card.querySelector('.card-body p:last-child').innerHTML = UPDATE_OBJ.body

            postForm.reset()

            updateId = null

            addPostBtn.classList.remove('d-none')
            updatePostBtn.classList.add('d-none')

            spinner.classList.add('d-none')

            snackbar('Comment updated successfully !!!', 'success')

        } else {
            spinner.classList.add('d-none')
            snackbar('Something went wrong', 'error')
        }
    }
}

function onRemove(ele) {

    let REMOVE_ID = ele.closest('.post-card').id

    Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to remove this comment?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Remove',
        cancelButtonText: 'Cancel'
    }).then(result => {

        if (result.isConfirmed) {

            spinner.classList.remove('d-none')

            let REMOVE_URL = `${BASE_URL}/comments/${REMOVE_ID}`

            let xhr = new XMLHttpRequest()

            xhr.open('DELETE', REMOVE_URL)

            xhr.send(null)

            xhr.onload = function () {

                if (xhr.status >= 200 && xhr.status <= 299) {

                    let card = document.getElementById(REMOVE_ID)

                    card.remove()

                    spinner.classList.add('d-none')

                    snackbar('Comment removed successfully !!!', 'success')

                } else {
                    spinner.classList.add('d-none')
                    snackbar('Something went wrong', 'error')
                }
            }

            xhr.onerror = function () {
                spinner.classList.add('d-none')
                snackbar('Something went wrong', 'error')
            }
        }
    })
}

postForm.addEventListener('submit', onPostSubmit)
updatePostBtn.addEventListener('click', onUpdatePost)