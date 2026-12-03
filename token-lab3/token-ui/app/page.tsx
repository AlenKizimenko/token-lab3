"use client";

import { useState, useEffect } from "react";
import Web3 from "web3";

const CONTRACT_ADDRESS = "0x320CB4891De5024326d2B2a5A760da396a808163";

const CONTRACT_ABI = [
  {
    "inputs": [{ "internalType": "address", "name": "account", "type": "address" }],
    "name": "balanceOf",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "to", "type": "address" },
      { "internalType": "uint256", "name": "amount", "type": "uint256" }
    ],
    "name": "transfer",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "to", "type": "address" },
      { "internalType": "uint256", "name": "amount", "type": "uint256" }
    ],
    "name": "mint",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "decimals",
    "outputs": [{ "internalType": "uint8", "name": "", "type": "uint8" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "symbol",
    "outputs": [{ "internalType": "string", "name": "", "type": "string" }],
    "stateMutability": "view",
    "type": "function"
  }
];

export default function Home() {
  const [web3, setWeb3] = useState<Web3 | undefined>(undefined);
  const [userAddress, setUserAddress] = useState<string | undefined>(undefined);
  const [balance, setBalance] = useState<string>("0");
  const [decimals, setDecimals] = useState<number>(18);
  const [symbol, setSymbol] = useState<string>("");
  const [owner, setOwner] = useState<string>("");
  const [status, setStatus] = useState("");

  const [transferTo, setTransferTo] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [mintTo, setMintTo] = useState("");
  const [mintAmount, setMintAmount] = useState("");

  const isOwner = userAddress && owner && userAddress.toLowerCase() === owner.toLowerCase();

  const handleConnect = async () => {
    try {
      if (!(window as any).ethereum) {
        setStatus("Ошибка: MetaMask не установлен");
        return;
      }
      const _web3 = new Web3((window as any).ethereum);
      const [address] = await (window as any).ethereum.request({ method: "eth_requestAccounts" });
      setUserAddress(address);
      setWeb3(_web3);
      setStatus("Подключено");
    } catch (err: any) {
      setStatus(`Ошибка подключения: ${err.message}`);
    }
  };

  const loadData = async (w3: Web3, address: string) => {
    try {
      const contract = new w3.eth.Contract(CONTRACT_ABI as any, CONTRACT_ADDRESS);

      const [_balance, _decimals, _symbol, _owner] = await Promise.all([
        contract.methods.balanceOf(address).call() as Promise<string>,
        contract.methods.decimals().call() as Promise<string>,
        contract.methods.symbol().call() as Promise<string>,
        contract.methods.owner().call() as Promise<string>,
      ]);

      const dec = Number(_decimals);
      const formatted = w3.utils.fromWei(_balance, "ether");
      setBalance(formatted);
      setDecimals(dec);
      setSymbol(_symbol);
      setOwner(_owner);
    } catch (err: any) {
      console.error("Ошибка загрузки данных:", err);
      setStatus(`Ошибка загрузки: ${err.message}`);
    }
  };

  useEffect(() => {
    if (web3 && userAddress) {
      loadData(web3, userAddress);
    }
  }, [web3, userAddress]);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!web3 || !userAddress) return;
    try {
      setStatus("Отправка перевода...");
      const contract = new web3.eth.Contract(CONTRACT_ABI as any, CONTRACT_ADDRESS);
      const amountWei = web3.utils.toWei(transferAmount, "ether");
      await contract.methods.transfer(transferTo, amountWei).send({ from: userAddress });
      setStatus("Перевод выполнен!");
      setTransferTo("");
      setTransferAmount("");
      loadData(web3, userAddress);
    } catch (err: any) {
      console.error(err);
      setStatus(`Ошибка перевода: ${err.message}`);
    }
  };

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!web3 || !userAddress) return;
    try {
      setStatus("Чеканка токенов...");
      const contract = new web3.eth.Contract(CONTRACT_ABI as any, CONTRACT_ADDRESS);
      const amountWei = web3.utils.toWei(mintAmount, "ether");
      await contract.methods.mint(mintTo, amountWei).send({ from: userAddress });
      setStatus("Токены созданы!");
      setMintTo("");
      setMintAmount("");
      loadData(web3, userAddress);
    } catch (err: any) {
      console.error(err);
      setStatus(`Ошибка чеканки: ${err.message}`);
    }
  };

  const handleWatchAsset = async () => {
    try {
      if (!(window as any).ethereum) return;
      const wasAdded = await (window as any).ethereum.request({
        method: "wallet_watchAsset",
        params: {
          type: "ERC20",
          options: {
            address: CONTRACT_ADDRESS,
            symbol: symbol || "MTK",
            decimals: decimals,
          },
        },
      });
      if (wasAdded) setStatus("Токен добавлен в MetaMask!");
      else setStatus("Пользователь отменил добавление");
    } catch (err: any) {
      setStatus(`Ошибка добавления: ${err.message}`);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center bg-zinc-50 p-8 font-sans dark:bg-black">
      <h1 className="mb-6 text-3xl font-bold text-black dark:text-white">Токен {symbol}</h1>

      {!userAddress ? (
        <button onClick={handleConnect} className="rounded bg-green-600 px-6 py-2 text-white hover:bg-green-700">
          Connect MetaMask
        </button>
      ) : (
        <div className="w-full max-w-lg">
          <div className="mb-6 rounded border bg-white p-4 text-black shadow dark:bg-gray-800 dark:text-white">
            <p><strong>Адрес:</strong> <span className="font-mono text-sm break-all">{userAddress}</span></p>
            <p><strong>Баланс:</strong> {balance} {symbol}</p>
            <p><strong>Владелец:</strong> <span className="font-mono text-sm break-all">{owner}</span></p>
            {isOwner && <p className="text-green-600 font-bold">Вы — владелец контракта</p>}
          </div>

          <button onClick={handleWatchAsset} className="mb-6 w-full rounded bg-purple-600 px-4 py-2 text-white hover:bg-purple-700">
            Добавить {symbol} в MetaMask
          </button>

          <form onSubmit={handleTransfer} className="mb-6 flex flex-col gap-3 rounded border bg-white p-4 shadow dark:bg-gray-800">
            <h2 className="text-lg font-bold text-black dark:text-white">Перевод</h2>
            <input
              placeholder="Адрес получателя"
              value={transferTo}
              onChange={(e) => setTransferTo(e.target.value)}
              className="rounded border p-2 text-black"
              required
            />
            <input
              placeholder="Сумма"
              type="number"
              step="any"
              value={transferAmount}
              onChange={(e) => setTransferAmount(e.target.value)}
              className="rounded border p-2 text-black"
              required
            />
            <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
              Отправить
            </button>
          </form>

          {isOwner && (
            <form onSubmit={handleMint} className="mb-6 flex flex-col gap-3 rounded border bg-white p-4 shadow dark:bg-gray-800">
              <h2 className="text-lg font-bold text-black dark:text-white">Чеканка (только владелец)</h2>
              <input
                placeholder="Адрес получателя"
                value={mintTo}
                onChange={(e) => setMintTo(e.target.value)}
                className="rounded border p-2 text-black"
                required
              />
              <input
                placeholder="Сумма"
                type="number"
                step="any"
                value={mintAmount}
                onChange={(e) => setMintAmount(e.target.value)}
                className="rounded border p-2 text-black"
                required
              />
              <button type="submit" className="rounded bg-orange-600 px-4 py-2 text-white hover:bg-orange-700">
                Создать токены
              </button>
            </form>
          )}

          {status && <p className="text-sm text-blue-600 break-all">{status}</p>}
        </div>
      )}
    </div>
  );
}