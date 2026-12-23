const ADMIN_PASSWORD = "123456";


let adminUnlocked = false;



const initialProducts = [

    {
        id: 1,
        name: "日常帆布袋",
        price: 280,
        stock: 8,
        emoji: "👜"
    },

    {
        id: 2,
        name: "陶作隨行杯",
        price: 420,
        stock: 5,
        emoji: "☕"
    },

    {
        id: 3,
        name: "香氛小蠟燭",
        price: 350,
        stock: 12,
        emoji: "🕯️"
    },

    {
        id: 4,
        name: "手帳記事本",
        price: 180,
        stock: 3,
        emoji: "📔"
    }

];




function load(key, fallback) {

    try {

        const value = localStorage.getItem(key);

        return value
            ? JSON.parse(value)
            : fallback;

    } catch (error) {

        return fallback;

    }

}



let products = load(
    "mori_products",
    initialProducts
);



let cart = load(
    "mori_cart",
    []
);



let orders = load(
    "mori_orders",
    []
);




function save() {

    localStorage.setItem(
        "mori_products",
        JSON.stringify(products)
    );

    localStorage.setItem(
        "mori_cart",
        JSON.stringify(cart)
    );

    localStorage.setItem(
        "mori_orders",
        JSON.stringify(orders)
    );

}



const money = n =>
    "NT$ " + Number(n).toLocaleString("zh-TW");



function safe(value) {

    return String(value).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));

}




function showPage(id) {

    document.querySelectorAll(".page")
        .forEach(page => {
            page.classList.remove("active");
        });

    document.getElementById(id)
        .classList.add("active");

   
    if (id === "admin") {

        if (adminUnlocked) {
            document.getElementById("adminLogin").style.display = "none";
            document.getElementById("adminContent").style.display = "block";
            renderAdmin();
        } else {
            document.getElementById("adminLogin").style.display = "block";
            document.getElementById("adminContent").style.display = "none";
            document.getElementById("adminPassword").value = "";
            document.getElementById("loginError").textContent = "";
        }

    }

    if (id === "shop") {
        renderShop();
    }

    if (id === "cart") {
        renderCart();
    }

    if (id === "orders") {
        renderOrders();
    }

    window.scrollTo(0, 0);
}

function unlockAdmin() {

    const password = document.getElementById("adminPassword").value;
    const error = document.getElementById("loginError");

    if (password === ADMIN_PASSWORD) {

        adminUnlocked = true;

        document.getElementById("adminLogin").style.display = "none";
        document.getElementById("adminContent").style.display = "block";

        error.textContent = "";

        renderAdmin();

    } else {

        error.textContent = "密碼錯誤，請重新輸入！";

        document.getElementById("adminPassword").value = "";

    }
}



function lockAdmin() {

    adminUnlocked = false;

    document.getElementById("adminContent").style.display = "none";
    document.getElementById("adminLogin").style.display = "block";

    document.getElementById("adminPassword").value = "";
    document.getElementById("loginError").textContent = "";

}



function renderShop() {

    const grid = document.getElementById("productGrid");

    grid.innerHTML = products.map(p => `

        <article class="card">

            <div class="product-art">
                ${safe(p.emoji || "📦")}
            </div>

            <div class="product-info">

                <h3>${safe(p.name)}</h3>

                <div class="muted">
                    庫存：${p.stock} 件
                </div>

                <div class="price">
                    ${money(p.price)}
                </div>

                <div class="product-bottom">

                    <span class="muted">
                        ${p.stock > 0 ? "現貨供應" : "目前缺貨"}
                    </span>

                    <button
                        ${p.stock <= 0 ? "disabled" : ""}
                        onclick="addToCart(${p.id})">

                        加入購物車

                    </button>

                </div>

            </div>

        </article>

    `).join("") || '<div class="empty">目前沒有商品</div>';


    updateCartCount();

}



function addToCart(id) {

    const product = products.find(p => p.id === id);

    if (!product || product.stock <= 0) {

        return alert("商品目前沒有庫存");

    }


    const item = cart.find(x => x.id === id);

    const count = item ? item.qty : 0;


    if (count >= product.stock) {

        return alert("購買數量已達庫存上限");

    }


    if (item) {

        item.qty++;

    } else {

        cart.push({
            id: id,
            qty: 1
        });

    }


    save();

    updateCartCount();

    alert("已加入購物車！");

}



function updateCartCount() {

    const count = cart.reduce(
        (sum, item) => sum + item.qty,
        0
    );

    document.getElementById("cartCount")
        .textContent = count;

}



function cartTotal() {

    return cart.reduce((sum, item) => {

        const product = products.find(
            p => p.id === item.id
        );

        return sum + (
            product
                ? product.price * item.qty
                : 0
        );

    }, 0);

}



function renderCart() {

    const el = document.getElementById("cartContent");


    
    cart = cart.filter(item =>
        products.some(p => p.id === item.id)
    );


    if (!cart.length) {

        el.innerHTML = `
            <div class="empty">
                購物車目前是空的。
            </div>
        `;

        updateCartCount();

        return;

    }


    el.innerHTML = cart.map(item => {

        const product = products.find(
            p => p.id === item.id
        );


        return `

            <div class="cart-row">

                <div>

                    <b>${safe(product.name)}</b>

                    <div class="muted">
                        ${money(product.price)}／件
                        · 庫存 ${product.stock}
                    </div>

                </div>


                <div class="qty">

                    <button
                        class="secondary"
                        onclick="changeQty(${product.id}, -1)">

                        −

                    </button>

                    <b>${item.qty}</b>

                    <button
                        class="secondary"
                        onclick="changeQty(${product.id}, 1)">

                        ＋

                    </button>

                    <button
                        class="danger"
                        onclick="removeCart(${product.id})">

                        移除

                    </button>

                </div>

            </div>

        `;

    }).join("");


    el.innerHTML += `

        <div class="total">
            合計：${money(cartTotal())}
        </div>

        <button onclick="goCheckout()">
            前往結帳
        </button>

    `;


    updateCartCount();

}




function changeQty(id, change) {

    const item = cart.find(x => x.id === id);

    const product = products.find(p => p.id === id);


    if (!item || !product) {
        return;
    }


    const newQty = item.qty + change;


    if (newQty < 1) {

        removeCart(id);

        return;

    }


    if (newQty > product.stock) {

        return alert("數量不能超過目前庫存");

    }


    item.qty = newQty;

    save();

    renderCart();

}



function removeCart(id) {

    cart = cart.filter(
        item => item.id !== id
    );

    save();

    renderCart();

}




function goCheckout() {

    if (!cart.length) {

        return alert("購物車是空的");

    }


    for (const item of cart) {

        const product = products.find(
            p => p.id === item.id
        );


        if (!product || item.qty > product.stock) {

            return alert("商品庫存不足，請返回購物車調整");

        }

    }


    const summary = document.getElementById(
        "checkoutSummary"
    );


    summary.innerHTML = `

        <h3>訂單摘要</h3>

        ${cart.map(item => {

            const product = products.find(
                p => p.id === item.id
            );

            return `

                <p>
                    ${safe(product.name)}
                    × ${item.qty}
                    ${money(product.price * item.qty)}
                </p>

            `;

        }).join("")}

        <h3>總金額：${money(cartTotal())}</h3>

    `;


    showPage("checkout");

}




function placeOrder() {

    const name = document.getElementById("buyerName")
        .value.trim();

    const phone = document.getElementById("buyerPhone")
        .value.trim();

    const address = document.getElementById("buyerAddress")
        .value.trim();


    if (!name || !phone || !address) {

        return alert("請填寫收件人、電話及地址");

    }


    
    for (const item of cart) {

        const product = products.find(
            p => p.id === item.id
        );


        if (!product || item.qty > product.stock) {

            return alert("庫存已變動，請重新確認購物車");

        }

    }


    
    const items = cart.map(item => {

        const product = products.find(
            p => p.id === item.id
        );


        product.stock -= item.qty;


        return {

            id: product.id,

            name: product.name,

            price: product.price,

            qty: item.qty

        };

    });


    
    const order = {

        id: Date.now(),

        date: new Date().toLocaleString("zh-TW"),

        name: name,

        phone: phone,

        address: address,

        note: document.getElementById("buyerNote").value,

        items: items,

        total: items.reduce(
            (sum, item) =>
                sum + item.price * item.qty,
            0
        ),

        status: "已成立"

    };


    orders.unshift(order);


    
    cart = [];


    
    save();


    alert("訂單成立！");


    showPage("orders");

}




function renderOrders() {

    const el = document.getElementById("orderList");


    if (!orders.length) {

        el.innerHTML = `
            <div class="empty">
                尚無訂單
            </div>
        `;

        return;

    }


    el.innerHTML = orders.map(order => `

        <div class="order-row">

            <div>

                <b>
                    訂單 #${order.id.toString().slice(-6)}
                </b>

                <div class="muted">
                    ${safe(order.date)}
                    · ${safe(order.name)}
                </div>

                <div class="small">

                    ${order.items.map(item =>
                        safe(item.name) + " × " + item.qty
                    ).join("、")}

                </div>

            </div>


            <div>

                <b>${money(order.total)}</b>

                <div class="muted">
                    ${safe(order.status)}
                </div>

            </div>

        </div>

    `).join("");

}



function renderAdmin() {

    const productArea = document.getElementById(
        "adminProducts"
    );

    const orderArea = document.getElementById(
        "adminOrders"
    );


    // 顯示商品資料
    productArea.innerHTML = products.map(product => `

        <div class="admin-product">

            <div>

                <b>
                    ${safe(product.emoji || "📦")}
                    ${safe(product.name)}
                </b>

                <div class="muted">

                    ${money(product.price)}

                    ·

                    <span class="${product.stock <= 3 ? "stock-low" : ""}">
                        庫存 ${product.stock}
                    </span>

                </div>

            </div>


            <div class="qty">

                <button
                    class="secondary"
                    onclick="adjustStock(${product.id}, -1)">

                    −

                </button>

                <button
                    class="secondary"
                    onclick="adjustStock(${product.id}, 1)">

                    ＋

                </button>

                <button
                    class="danger"
                    onclick="deleteProduct(${product.id})">

                    刪除

                </button>

            </div>

        </div>

    `).join("") || '<div class="empty">尚無商品</div>';


   
    orderArea.innerHTML = orders.map(order => `

        <div class="order-row">

            <div>

                <b>
                    #${order.id.toString().slice(-6)}
                    · ${safe(order.name)}
                </b>

                <div class="muted">

                    ${order.items.map(item =>
                        safe(item.name) + " × " + item.qty
                    ).join("、")}

                </div>

            </div>


            <div>

                <b>${money(order.total)}</b>

                <div class="muted">
                    ${safe(order.status)}
                </div>

                ${
                    order.status !== "已取消"

                    ? `

                        <button
                            class="danger small"
                            onclick="cancelOrder(${order.id})">

                            取消訂單並回補庫存

                        </button>

                    `

                    : ""

                }

            </div>

        </div>

    `).join("") || '<div class="empty">尚無訂單</div>';

}




function addProduct() {

    const name = document.getElementById("newName")
        .value.trim();

    const price = Number(
        document.getElementById("newPrice").value
    );

    const stock = Number(
        document.getElementById("newStock").value
    );

    const emoji = document.getElementById("newEmoji")
        .value.trim() || "📦";


    if (
        !name ||
        !Number.isFinite(price) ||
        price < 0 ||
        !Number.isInteger(stock) ||
        stock < 0
    ) {

        return alert("請輸入正確的商品名稱、價格及庫存");

    }


    products.push({

        id: Date.now(),

        name: name,

        price: price,

        stock: stock,

        emoji: emoji

    });


    save();


    
    [
        "newName",
        "newPrice",
        "newStock",
        "newEmoji"

    ].forEach(id => {

        document.getElementById(id).value = "";

    });


    renderAdmin();

}




function adjustStock(id, change) {

    const product = products.find(
        p => p.id === id
    );


    if (product) {

        product.stock = Math.max(
            0,
            product.stock + change
        );


        save();

        renderAdmin();

    }

}




function deleteProduct(id) {

    if (!confirm("確定刪除此商品？")) {

        return;

    }


    products = products.filter(
        p => p.id !== id
    );


    cart = cart.filter(
        item => item.id !== id
    );


    save();

    renderAdmin();

}


function cancelOrder(id) {

    const order = orders.find(
        o => o.id === id
    );


    if (!order || order.status === "已取消") {

        return;

    }


    if (!confirm("確定取消訂單並回補庫存？")) {

        return;

    }


    
    order.items.forEach(item => {

        const product = products.find(
            p => p.id === item.id
        );


        if (product) {

            product.stock += item.qty;

        }

    });


    order.status = "已取消";


    save();

    renderAdmin();

}




function resetDemo() {

    if (!confirm("確定恢復初始商品並清除示範訂單與購物車？")) {

        return;

    }


    products = initialProducts.map(
        product => ({ ...product })
    );

    cart = [];

    orders = [];


    save();

    renderAdmin();

    alert("已恢復初始資料");

}

renderShop();
