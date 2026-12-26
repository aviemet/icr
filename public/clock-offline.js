// Offline stand-in for the Shift Clock. It shares the "icr_evv_offline" database
// with app/frontend/domains/Clock/offlineQueue.ts; keep the names and shapes in step.
(function () {
  const list = document.getElementById("shifts")
  const message = document.getElementById("message")
  let saving = false
  let online = false

  function open() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("icr_evv_offline", 2)
      request.onupgradeneeded = () => {
        for (const name of ["punches", "shifts"]) {
          if (!request.result.objectStoreNames.contains(name)) request.result.createObjectStore(name, { keyPath: "id" })
        }
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  async function readAll(name) {
    const database = await open()
    try {
      return await new Promise((resolve, reject) => {
        const request = database.transaction(name, "readonly").objectStore(name).getAll()
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
    } finally {
      database.close()
    }
  }

  async function savePunch(punch) {
    const database = await open()
    try {
      await new Promise((resolve, reject) => {
        const transaction = database.transaction("punches", "readwrite")
        transaction.objectStore("punches").put(punch)
        transaction.oncomplete = () => resolve()
        transaction.onerror = () => reject(transaction.error)
      })
    } finally {
      database.close()
    }
  }

  function locate() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) return resolve(null)
      navigator.geolocation.getCurrentPosition((position) => resolve(position.coords), () => resolve(null), {
        enableHighAccuracy: true, timeout: 10000, maximumAge: 0,
      })
    })
  }

  function stateOf(shift, punches) {
    const waiting = (action) => punches.some((punch) => punch.shiftId === shift.id && punch.action === action && !punch.rejection)
    if (waiting("clock_out")) return "done"
    return waiting("clock_in") ? "clocked_in" : shift.state
  }

  async function record(shift, action) {
    if (saving) return
    saving = true
    list.querySelectorAll("button").forEach((button) => { button.disabled = true })
    try {
      const coords = await locate()
      await savePunch({
        id: `${action}:${shift.id}:${Date.now()}`,
        action,
        shiftId: shift.id,
        userId: shift.userId,
        timestamp: new Date().toISOString(),
        latitude: coords ? coords.latitude : null,
        longitude: coords ? coords.longitude : null,
        accuracyMeters: coords ? coords.accuracy : null,
      })
      message.textContent = action === "clock_in" ? "Clock-in saved on this device." : "Clock-out saved on this device."
    } catch {
      message.textContent = "This punch could not be saved on this device. Write down the time and tell your supervisor."
    } finally {
      saving = false
      if (online) returnToClock()
      else await render()
    }
  }

  async function render() {
    const [shifts, punches] = await Promise.all([readAll("shifts"), readAll("punches")])
    const now = Date.now()
    const rows = shifts
      .map((shift) => ({ shift, state: stateOf(shift, punches) }))
      .filter(({ shift, state }) => state === "clocked_in" || new Date(shift.endsAt).getTime() > now)
      .sort((a, b) => a.shift.startsAt.localeCompare(b.shift.startsAt))
    const active = rows.some(({ state }) => state === "clocked_in")
    const time = (iso) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })

    list.replaceChildren(...rows.map(({ shift, state }) => {
      const item = document.createElement("li")
      const label = document.createElement("span")
      label.textContent = `${time(shift.startsAt)} - ${time(shift.endsAt)}`
      item.append(label)
      const action = state === "clocked_in" ? "clock_out" : "clock_in"
      if (state === "clocked_in" || (state === "ready" && !active)) {
        const button = document.createElement("button")
        button.type = "button"
        button.dataset.action = action
        button.textContent = action === "clock_in" ? "Clock In" : "Clock Out"
        button.addEventListener("click", () => record(shift, action))
        item.append(button)
      }
      return item
    }))
    if (rows.length === 0 && !message.textContent) message.textContent = "No shifts are saved on this device for today."
  }

  function returnToClock() {
    window.location.replace("/clock")
  }

  // A punch still being saved finishes before the page leaves.
  window.addEventListener("online", () => {
    online = true
    if (!saving) returnToClock()
  })
  window.addEventListener("offline", () => { online = false })
  render().catch(() => { message.textContent = "Saved shifts could not be read on this device." })
})()
