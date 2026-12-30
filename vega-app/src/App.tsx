import {WebView} from '@amazon-devices/webview';
import * as React from 'react';
import {useRef} from 'react';
import {View, StyleSheet} from 'react-native';
import {
  useHideSplashScreenCallback,
  usePreventHideSplashScreen,
} from '@amazon-devices/react-native-kepler';
import {
  SslErrorData,
  WebViewErrorEvent,
  WebViewHttpErrorEvent,
  WebViewNavigationEvent,
} from '@amazon-devices/webview/dist/types/WebViewTypes';
import {TIZENTUBE_SCRIPT} from './tizenTubeScript';

export const App = () => {
  const webRef = useRef<any>(null);
  const injectTizenTube = () => {
    const label = (expr: string) =>
      "var d=document.getElementById('ttd')||document.body.appendChild(document.createElement('div'));d.id='ttd';d.style.cssText='position:fixed;top:40px;left:40px;z-index:2147483647;background:red;color:white;font-size:24px';d.textContent=" + expr + ";";
    const run = (js: string) => webRef.current?.injectJavaScript(js + ' true;');
    const code = TIZENTUBE_SCRIPT;
    run("window.__ttc='';");
    for (let i = 0; i < code.length; i += 50000) {
      run('window.__ttc+=' + JSON.stringify(code.slice(i, i + 50000)) + ';');
    }
    run(
      "try {if(!window.__ttDone&&(location.hostname==='youtube.com'||location.hostname.endsWith('.youtube.com'))){window.__ttDone=1;var r={createHTML:function(x){return x},createScript:function(x){return x},createScriptURL:function(x){return x}},c=window.__ttc;if(window.trustedTypes){var t;try{t=trustedTypes.createPolicy('default',r)}catch(e){t=trustedTypes.createPolicy('tt',r)}c=t.createScript(c)}(0,eval)(c);}} catch (e) {" +
        label("'TT error: ' + e.message") +
        "}",
    );
  };
  // By default splash screen is shown in app launch, as the splash
  // screen images are bundled in this app (assets/raw/ folder)
  // Declare that application wants to extend splash screen lifecycle
  usePreventHideSplashScreen();
  const hideSplashScreenCallback = useHideSplashScreenCallback();
  return (
    <View style={styles.container}>
      <WebView
        onMessage={(event: any) => {
          let msg: any;
          try {
            msg = JSON.parse(event.nativeEvent.data);
          } catch {
            return;
          }
          const {sb, url} = msg || {};
          if (
            typeof sb !== 'number' ||
            typeof url !== 'string' ||
            !url.startsWith('https://sponsor.ajay.app/api/')
          ) {
            return;
          }
          const reply = (status: number, body: string) =>
            webRef.current?.injectJavaScript(
              `window.__sbReply&&window.__sbReply(${sb},${status},${JSON.stringify(body)});true;`,
            );
          fetch(url)
            .then(r => r.text().then(body => reply(r.status, body)))
            .catch(() => reply(0, ''));
        }}
        ref={webRef}
        style={styles.webview}
        allowSystemKeyEvents
        allowsDefaultMediaControl
        domStorageEnabled
        hasTVPreferredFocus
        javaScriptEnabled
        mediaPlaybackRequiresUserAction={false}
        mixedContentMode="compatibility"
        // thirdPartyCookiesEnabled
        userAgent="Mozilla/5.0 (LINUX) Cobalt/25.lts.30.1034943-gold (unlike Gecko) v8/8.8.278.17-jit gles Starboard/16, Amazon_ATV_mt8696_2020/1 (Amazon, AFTKA, Wireless)"
        source={{
          // headers: {},
          uri: "https://www.youtube.com/tv",
        }}
        onLoad={(_event: WebViewNavigationEvent) => {
          console.info('Page loading completed...');
          // Hide the splash screen
          hideSplashScreenCallback();
          webRef.current?.injectJavaScript(String.raw`(function(){
            if(window.__sbShim)return;window.__sbShim=1;
            var real=window.fetch,wait={},n=0;
            window.__sbReply=function(id,status,body){
              var w=wait[id];if(!w)return;delete wait[id];
              if(status)w.ok(new Response(body,{status:status}));else w.fail(new TypeError('SponsorBlock request failed'));
            };
            window.fetch=function(input,init){
              if(typeof input==='string'&&input.indexOf('https://sponsor.ajay.app/api/')===0&&(!init||!init.method||init.method==='GET')){
                return new Promise(function(ok,fail){var id=++n;wait[id]={ok:ok,fail:fail};window.ReactNativeWebView.postMessage(JSON.stringify({sb:id,url:input}));});
              }
              return real.apply(this,arguments);
            };
          })();true;`);
          injectTizenTube();
        }}
        onLoadStart={(_event: WebViewNavigationEvent) => {
          console.info('Page loading started...');
        }}
        onError={({
          nativeEvent: {code, url, description},
        }: WebViewErrorEvent) => {
          console.error(`[onError]: (${code}: ${url}) ${description}`);
        }}
        onHttpError={({
          nativeEvent: {url, statusCode: code, description, isMainFrame},
        }: WebViewHttpErrorEvent) => {
          console.error(`[onHttpError]: (${code}: ${url}) ${description}`);
          console.error(`[onHttpError]: isMainFrame: ${isMainFrame}`);
        }}
        onSslError={({code, url, description}: SslErrorData) => {
          console.error(`[onSslError]: (${code}: ${url}) ${description}`);
        }}
      />
    </View>
  );
};

// Styles for layout, which are necessary for proper focus behavior
const styles = StyleSheet.create({
  container: {flex: 1},
  webview: {backgroundColor: '#000000'},
});
