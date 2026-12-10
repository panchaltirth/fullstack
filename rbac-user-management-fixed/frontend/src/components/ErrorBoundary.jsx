import React from 'react';
export default class ErrorBoundary extends React.Component{
 constructor(p){super(p);this.state={failed:false};}
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(e){console.error(e);}
 render(){return this.state.failed?<main className="container"><h2>Page error</h2><p>Refresh the page. If this continues, check the browser console.</p></main>:this.props.children;}
}
