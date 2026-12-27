import {WebView} from '@amazon-devices/webview';
import * as React from 'react';
import {useRef, useState} from 'react';
import {View, StyleSheet, Text} from 'react-native';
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
import {TIZENTUBE_SCRIPT} from './bundledTizenTube';

export const App = () => {
  const webRef = useRef<any>(null);
  const loadCount = useRef(0);
  const injectedRef = useRef<boolean>(false);
  const [onLoadCount, setOnLoadCount] = useState<number>(0);

  const injectTizenTube = (url: string) => {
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
        userAgent="Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.5) AppleWebKit/537.36 (KHTML, like Gecko) 85.0.4183.93/6.5 TV Safari/537.36"
        source={{
          // headers: {},
          uri: "https://www.youtube.com/tv",
        }}
        onLoad={(_event: WebViewNavigationEvent) => {
          console.info('Page loading completed...');
          // Hide the splash screen
          hideSplashScreenCallback();
          // TEMPORARY: count page loads on screen
          loadCount.current += 1;
          webRef.current?.injectJavaScript(
            "var n=document.getElementById('ttn')||document.body.appendChild(document.createElement('div'));n.id='ttn';n.style.cssText='position:fixed;top:40px;right:40px;z-index:2147483647;background:blue;color:white;font-size:24px';n.textContent='onLoad: " +
              loadCount.current +
              "'; true;",
          );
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
