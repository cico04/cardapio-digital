import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, addDoc, doc, getDoc, getDocs, query, where, deleteDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyC-eQjQOy0nPEQlOSB5LGqyL0TMqJEItj0",
    authDomain: "meucardapiodigital-fcedd.firebaseapp.com",
    projectId: "meucardapiodigital-fcedd",
    storageBucket: "meucardapiodigital-fcedd.firebasestorage.app",
    messagingSenderId: "803590703654",
    appId: "1:803590703654:web:1f10322f437ee38a5a34e7"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// --- CLOUDINARY ---
async function uploadParaCloudinary(file) {
    const cloudName = "dpme0uwcn"; 
    const unsignedUploadPreset = "cardapio";
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", unsignedUploadPreset);

    try {
        const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
            method: "POST",
            body: formData
        });
        const data = await response.json();
        return data.secure_url || null;
    } catch (e) {
        console.error("Erro Cloudinary:", e);
        return null;
    }
}

// --- FUNÇÕES DE PRODUTO (ADMIN) ---
export async function cadastrarProduto(nome, preco, descricao, arquivoFoto) {
    if (!auth.currentUser) return;
    try {
        let urlFinal = "https://via.placeholder.com/300"; 
        if (arquivoFoto) {
            const link = await uploadParaCloudinary(arquivoFoto);
            if (link) urlFinal = link;
        }
        await addDoc(collection(db, "produtos"), {
            nome: nome,
            preco: parseFloat(preco),
            descricao: descricao,
            urlFoto: urlFinal,
            idLoja: auth.currentUser.email,
            dataCriacao: new Date()
        });
        return true;
    } catch (e) {
        console.error("Erro ao salvar produto:", e);
        throw e;
    }
}

export async function buscarProdutos() {
    if (!auth.currentUser) return [];
    const q = query(collection(db, "produtos"), where("idLoja", "==", auth.currentUser.email));
    const snap = await getDocs(q);
    return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function deletarProduto(id) {
    await deleteDoc(doc(db, "produtos", id));
}

// --- CONFIGURAÇÃO DA LOJA ---
export async function salvarConfigLoja(nomeLoja, whatsapp) {
    if (!auth.currentUser) return;
    const userRef = doc(db, "usuarios", auth.currentUser.email);
    await setDoc(userRef, { nomeLoja, whatsapp }, { merge: true });
}

// --- FUNÇÕES PÚBLICAS (CARDÁPIO) ---
export async function buscarProdutosPublico(emailDaLoja) {
    try {
        const produtosRef = collection(db, "produtos");
        const q = query(produtosRef, where("idLoja", "==", emailDaLoja)); 
        const querySnapshot = await getDocs(q);
        
        return querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (e) {
        console.error("Erro ao buscar produtos públicos:", e);
        return [];
    }
}

export async function buscarDadosLoja(emailDono) {
    try {
        const userRef = doc(db, "usuarios", emailDono);
        const snap = await getDoc(userRef);
        return snap.exists() ? snap.data() : null;
    } catch (e) { 
        return null; 
    }
}

window.auth = auth;