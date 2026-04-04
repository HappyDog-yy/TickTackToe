// import { useState } from "react/cjs/react.production";
import { useState } from "react";

export default function Game(){
  // 添加状态用于跟踪下一个玩家和落子地址
  // const [xIsNext,setXIsNext] = useState(true);//不需要，可根据当前选定的序列计算
  const [history,setHistory] = useState([Array(9).fill(null)]);
  // 跟踪用户当前正在查看的新state变量
  const [curMove,setCurMove] = useState(0);
  const xIsNext = curMove%2 ===0;
  // 渲染当前选定的着法
  const curSquares = history[curMove];

  function handlePlay(nextSquares){
    const nextHistory = [...history.slice(0,curMove+1),nextSquares];
    setHistory(nextHistory);
    setCurMove(nextHistory.length-1);
    // // 每次落子更新游戏方
    // setXIsNext(!xIsNext);
  }

  // 跳转
  function jumpTo(nextMove){
    setCurMove(nextMove);
    // 如果将其设置为偶数，还应该改变xIsNext
    // setXIsNext(nextMove%2 === 0);

  }

  const moves = history.map((squares,move)=>{
    // 将历史数据映射成用户可以点击的按钮列表
    let description;
    if(move>0){
      description = 'Move to ' + move;
    }else{
      description = "Restart"
    }
    return (
      <li key={move}>
        <button onClick={()=>jumpTo(move)}>{description}</button>
      </li>
    );
    // 返回的列表没有对应唯一的索引，浏览器控制台报错
    // 落子的索引是安全的，因为一定是按照123的顺序
    // Each child in a list should have a unique "key" prop.
  });
  // board将调用该函数用于更新信息
  return (
    <>
      <h1>TickTackToe</h1>
      <div className="game">
        <div className="game-board">
          {/* 将board完全交给game来控制 */}
          <Board xIsNext={xIsNext} squares={curSquares} onPlay={handlePlay}/>
        </div>
        <div className="game-info">
          <div>Click to before step</div>
          <ul>{moves}</ul>
          </div>
      </div>
    </>

  );
}

// 使用ESM中的默认导出，导出下面的组件,同时也代表下面的函数是该文件中的主要函数
// 组件：返回标签的JS函数
function Board({xIsNext,squares,onPlay}) {
  // 需要九个这样的格子，但是组件必须返回单个JSX元素

  // 状态提升，便于通信和管理子组件
  // const [squares,setSquares] = useState(Array(9).fill(null));
  // 还需要将此组件向下传递给它渲染的每一个Square
  // 交替落子如何实现-->向父组件添加一个state,初始状态设置为true
  // 每次玩家落子时，该布尔值翻转用于确定下一个玩家-->添加在点击处理事件中
  // const [xIsNext,setXIsNext] = useState(true);

  const winner = calcWin(squares);//返回X或者O
  // fix:平局判断->只有赢家为空并且所有格子都不为空得时候才会是平局
  const isDraw = !winner && squares.every(square => square !== null);
  let status;
  if(winner){
    status = "winner:"+winner+',congruations!!';
  }else if(isDraw) {
    status = "Draw! 🤝";
  }else{
    status = "next palyer:"+(xIsNext?"X":"O");
  }

  function handleClick(i){
    // 点击就立刻检查是否游戏结束
    if(calcWin(squares) || squares[i]){return;}

    // 创建数组的副本??为了之后可以撤销，避免数据突变，以后可以重用他们
    const nextSquares = squares.slice();
    // 将X添加到第i个方块，点击后第i个组件出现X
    // nextSquares[i] = 'X';

    // 解决一个方块上XO可以变化的问题：如果nextSquares[i]不为空，返回
    // if(nextSquares[i]){return;}

    // 玩家交替落子
    if(xIsNext){
      nextSquares[i] = 'X';
    }else{nextSquares[i] = 'O';}
    onPlay(nextSquares);
    // 调用该函数，代表state已经改变，会触发使用state的组件及其子组件重新渲染
    // xIsNext = setXIsNext(!xIsNext);//修改状态必须调用set函数
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="board-row">
        <Square value = {squares[0]} onSquareClick = {()=>handleClick(0)} isEven={0}/>
        <Square value = {squares[1]} onSquareClick = {()=>handleClick(1)} isEven={1}/>
        <Square value = {squares[2]} onSquareClick = {()=>handleClick(2)} isEven={0}/>
      </div>
      <div className="board-row">
        <Square value = {squares[3]} onSquareClick = {()=>handleClick(3)} isEven={1}/>
        <Square value = {squares[4]} onSquareClick = {()=>handleClick(4)} isEven={0}/>
        <Square value = {squares[5]} onSquareClick = {()=>handleClick(5)} isEven={1}/>
      </div>
      <div className="board-row">
        <Square value = {squares[6]} onSquareClick = {()=>handleClick(6)} isEven={0}/>
        <Square value = {squares[7]} onSquareClick = {()=>handleClick(7)} isEven={1}/>
        <Square value = {squares[8]} onSquareClick = {()=>handleClick(8)} isEven={0}/>
      </div>
    </>
  );

  // 计算获胜,根据九个格子的状态
  function calcWin(squares){
    const lines = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];

    for(let i=0;i<lines.length;i++){
      const[a,b,c] = lines[i];
      // FIX：判断逻辑出错导致的胜利方出错
      if(squares[a]&&squares[a]===squares[b]&&squares[b]===squares[c]){
        return squares[a];
      }
    }return null;
  }
}

// 要从多个子组件中收集数据，或者让两个子组件互相通信=》
// 在父组件中声明共享state，父组件可以将该state传给子组件
// 使得子组件彼此同步并可以和父组件保持同步
// isEven用于判断格子奇偶，后面为格子添加背景颜色
function Square({value,onSquareClick,isEven}){
  // value就是父组件通过props传递的数据，子组件squares只读
  // 修改必须通过对应的set方法
  // 添加点击事件，点击放个会修改显示的值
  const className = `square ${isEven? 'square-even':'square-odd'}`;
  return (<button className={className} onClick={onSquareClick}>
    {value}</button>);
}

// 定义第一个方块，添加事件，点击之后内容变成X
// 不再使用上面的写九个方块按钮，因为react组件可以复用
// 就会导致每个方格现在都是一样的内容1
// 需要使用props将应有的值1-9从父组件board传到子组件square
// function Square(){
//     return <button className="square">1</button>;
// }

// 父组件
// 代表可以向square组件传递一个名为value的props
// function Square({value}){
//     return <button className="square">{value}</button>
// }

// // 点击时，数字变成X，添加交互事件
// function Square() {
//   // hook只能在组件的顶级调用
//   const [value, setValue] = useState(null);
//   // 初始时设置为空，代表什么都没有
//   function handleClick() {
//     // console.log("Clicked!!");
//     // 上面的可以实现，没点击一个，就会输出控制台信息一次
//     // 要实现能记住他被点击的次数，并且用x来填充
//     setValue("X");
//   }
//   // 每个格子都有自己的独立的state
//   return (
//     <button className="square" onClick={handleClick}>
//       {value}
//     </button>
//   );
// }