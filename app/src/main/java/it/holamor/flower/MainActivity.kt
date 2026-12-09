
package it.holamor.flower

import android.R
import android.app.Activity
import android.graphics.Color
import android.os.Bundle
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.widget.FrameLayout

class MainActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        setTheme(R.style.Theme_Material_Light_NoActionBar)
        super.onCreate(savedInstanceState)

        val webView = WebView(this)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.webChromeClient = WebChromeClient()
        val miei = assets.list("")?.filter {
            it.contains("index", true) || it.contains("script", true) ||
                    it.contains("style", true) || it == "assets"
        }
        android.widget.Toast.makeText(this, "Trovati: $miei", android.widget.Toast.LENGTH_LONG).show()
        webView.loadUrl("file:///android_asset/index.html")

        val contenitore = FrameLayout(this)
        contenitore.fitsSystemWindows = true
        contenitore.setBackgroundColor(Color.parseColor("#F4ECD8"))
        contenitore.addView(webView)
        setContentView(contenitore)
    }
}