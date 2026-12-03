// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Token is ERC20, Ownable {
    constructor(string memory _name, string memory _symbol, uint256 _totalSupply)
        ERC20(_name, _symbol)
        Ownable(msg.sender) // Владельцем становится создатель
    {
        // Минтим всё количество создателю при деплое
        _mint(msg.sender, _totalSupply);
    }

    // Функция чеканки, доступная только владельцу
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}