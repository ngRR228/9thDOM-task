const errorStatus = document.querySelector(".errorStatus")
const loadMoreBtn = document.querySelector(".load-more")
const inputFinder = document.querySelector("#input-finder")
const cards = document.querySelector("#list")

const pageSize = 6
let skip = 0
let total = 0
let search = ""
let timerId
let requestId = 0

function showUsers(users) {
    for (const user of users) {
        const card = document.createElement("div")
        card.dataset.id = user.id
        card.style.border = "1px solid black"
        card.style.padding = "10px"
        card.style.cursor = "pointer"

        const image = document.createElement("img")
        image.src = user.image
        image.width = 50
        image.alt = `${user.firstName} ${user.lastName}`

        const firstName = document.createElement("p")
        firstName.textContent = user.firstName

        const lastName = document.createElement("p")
        lastName.textContent = user.lastName

        const email = document.createElement("p")
        email.textContent = user.email

        const city = document.createElement("p")
        city.textContent = user.address.city

        card.append(image, firstName, lastName, email, city)
        cards.append(card)
    }
}

async function loadUsers(append = false) {
    const currentRequest = ++requestId
    const currentSearch = search
    const currentSkip = skip

    loadMoreBtn.disabled = true
    loadMoreBtn.textContent = "Загрузка..."
    errorStatus.textContent = "Загрузка..."

    const url = currentSearch
        ? `https://dummyjson.com/users/search?q=${encodeURIComponent(currentSearch)}`
        : `https://dummyjson.com/users?limit=${pageSize}&skip=${currentSkip}`

    try {
        const response = await fetch(url)
        if (!response.ok) throw new Error("Не удалось загрузить пользователей")

        const data = await response.json()
        if (currentRequest !== requestId) return

        if (!append) cards.innerHTML = ""
        showUsers(data.users)

        skip = currentSkip + data.users.length
        total = data.total
        loadMoreBtn.hidden = Boolean(currentSearch) || skip >= total
        errorStatus.textContent = data.users.length ? "" : "Пользователи не найдены"
    } catch (error) {
        if (currentRequest === requestId) {
            errorStatus.textContent = error.message
        }
    } finally {
        if (currentRequest === requestId) {
            loadMoreBtn.disabled = false
            loadMoreBtn.textContent = "Загрузить ещё"
        }
    }
}

inputFinder.addEventListener("input", () => {
    clearTimeout(timerId)
    requestId++
    loadMoreBtn.hidden = true

    timerId = setTimeout(() => {
        search = inputFinder.value.trim()
        skip = 0
        cards.innerHTML = ""
        loadUsers()
    }, 400)
})

loadMoreBtn.addEventListener("click", () => loadUsers(true))

function openModal(id) {
    const overlay = document.createElement("div")
    Object.assign(overlay.style, {
        position: "fixed",
        inset: "0",
        background: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: "1000"
    })

    const box = document.createElement("div")
    Object.assign(box.style, {
        background: "#fff",
        padding: "20px",
        borderRadius: "6px",
        maxWidth: "420px",
        width: "90%",
        position: "relative"
    })

    const closeBtn = document.createElement("button")
    closeBtn.textContent = "×"
    Object.assign(closeBtn.style, {
        position: "absolute",
        top: "10px",
        right: "10px",
        cursor: "pointer"
    })

    const content = document.createElement("div")
    content.textContent = "Загрузка..."

    function close() {
        overlay.remove()
        document.removeEventListener("keydown", handleKeydown)
    }

    function handleKeydown(event) {
        if (event.key === "Escape") close()
    }

    closeBtn.addEventListener("click", close)
    overlay.addEventListener("click", (event) => {
        if (event.target === overlay) close()
    })
    document.addEventListener("keydown", handleKeydown)

    box.append(closeBtn, content)
    overlay.append(box)
    document.body.append(overlay)

    async function loadDetails() {
        try {
            const response = await fetch(`https://dummyjson.com/users/${id}`)
            if (!response.ok) throw new Error("Не удалось загрузить данные пользователя")
            const user = await response.json()
            const details = [
                `Телефон: ${user.phone}`,
                `Возраст: ${user.age}`,
                `Компания: ${user.company.name}`,
                `Должность: ${user.company.title}`,
                `Адрес: ${user.address.country}, ${user.address.city}, ${user.address.address}`
            ]

            content.textContent = ""
            for (const detail of details) {
                const line = document.createElement("p")
                line.textContent = detail
                content.append(line)
            }
        } catch (error) {
            content.textContent = error.message
        }
    }

    loadDetails()
}

cards.addEventListener("click", (event) => {
    const card = event.target.closest("[data-id]")
    if (card) openModal(card.dataset.id)
})

loadUsers()
