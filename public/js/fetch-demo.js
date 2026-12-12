const API = "https://jsonplaceholder.typicode.com";

async function demo() {
    const controller = new AbortController();

    const promise = fetch(`${API}/posts/1`, {
        signal: controller.signal
    });

    controller.abort();

    try {
        await promise;
    } catch (error) {
        console.log("Request cancelled:", error.name);
    }
}

demo();

