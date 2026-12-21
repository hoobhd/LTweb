const products = [{
    "name": "Laptop Air 14",
    "price": 18990000,
    "category": "Laptop",
    "desc": "Mỏng nhẹ · 14 inch",
    "image": "item-1.svg"
}, {
    "name": "Chuột không dây M2",
    "price": 390000,
    "category": "Phụ kiện",
    "desc": "Pin 12 tháng",
    "image": "item-2.svg"
}, {
    "name": "Bàn phím cơ K87",
    "price": 1290000,
    "category": "Phụ kiện",
    "desc": "Switch tactile",
    "image": "item-3.svg"
}, {
    "name": "Màn hình View 27",
    "price": 5490000,
    "category": "Màn hình",
    "desc": "2K · 100 Hz",
    "image": "item-4.svg"
}, {
    "name": "Tai nghe Studio",
    "price": 2190000,
    "category": "Âm thanh",
    "desc": "Chống ồn chủ động",
    "image": "item-5.svg"
}, {
    "name": "Webcam Full HD",
    "price": 890000,
    "category": "Phụ kiện",
    "desc": "1080p · mic kép",
    "image": "item-6.svg"
}];
const catalog = document.querySelector("#catalog")
  , query = document.querySelector("#query")
  , category = document.querySelector("#category")
  , sort = document.querySelector("#sort");
let cart = JSON.parse(localStorage.getItem("th04-cart") || "[]");
function money(n) {
    return new Intl.NumberFormat("vi-VN").format(n) + " ₫"
}
function render() {
    let rows = products.filter(p => (category.value === "all" || p.category === category.value) && p.name.toLowerCase().includes(query.value.toLowerCase()));
    if (sort.value === "low")
        rows.sort( (a, b) => a.price - b.price);
    if (sort.value === "high")
        rows.sort( (a, b) => b.price - a.price);
    catalog.replaceChildren(...rows.map(p => {
        const col = document.createElement("div");
        col.className = "col";
        col.innerHTML = `<article class="card product-card shadow-sm"><img class="product-art card-img-top p-3" src="assets/${p.image}" alt=""><div class="card-body d-flex flex-column"><span class="badge text-bg-primary align-self-start">${p.category}</span><h2 class="h5 mt-2"></h2><p class="text-secondary flex-grow-1">${p.desc}</p><p class="price"></p><div class="d-flex gap-2"><button class="btn btn-outline-primary details">Chi tiết</button><button class="btn btn-primary add">Thêm vào giỏ</button></div></div></article>`;
        col.querySelector("h2").textContent = p.name;
        col.querySelector(".price").textContent = money(p.price);
        col.querySelector(".details").onclick = () => showDetail(p);
        col.querySelector(".add").onclick = () => add(p);
        return col
    }
    ));
    document.querySelector("#empty").classList.toggle("d-none", rows.length > 0)
}
function updateCart() {
    document.querySelector("#cartCount").textContent = cart.reduce( (s, p) => s + p.qty, 0);
    document.querySelector("#cartTotal").textContent = money(cart.reduce( (s, p) => s + p.price * p.qty, 0));
    localStorage.setItem("th04-cart", JSON.stringify(cart))
}
function add(p) {
    const item = cart.find(x => x.name === p.name);
    item ? item.qty++ : cart.push({
        ...p,
        qty: 1
    });
    updateCart();
    bootstrap.Toast.getOrCreateInstance("#cartToast").show()
}
function showDetail(p) {
    document.querySelector("#detailTitle").textContent = p.name;
    document.querySelector("#detailText").textContent = `${p.desc} · ${money(p.price)}`;
    bootstrap.Modal.getOrCreateInstance("#detailModal").show()
}
query.addEventListener("input", render);
category.addEventListener("change", render);
sort.addEventListener("change", render);
document.querySelector("#contact").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.currentTarget;
    document.querySelector("#formStatus").textContent = f.checkValidity() ? `Cảm ơn ${f.elements.name.value.trim()}! Form đã được mô phỏng.` : "Vui lòng kiểm tra các trường bắt buộc.";
    f.classList.add("was-validated")
}
);
document.querySelector("#clearCart").onclick = () => {
    cart = [];
    updateCart()
}
;
render();
updateCart();
