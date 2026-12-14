import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Pressable,
  StyleSheet,
  StatusBar,
} from "react-native";
import * as Speech from "expo-speech";
import Store from "@react-native-async-storage/async-storage";
import { WebView } from "react-native-webview";
import { words, talks, jobs, grammar } from "./course.json";
const host = process.env.EXPO_PUBLIC_SCHOOL_URL;
export default function App() {
  const [tab, T] = useState(0),
    [i, I] = useState(0),
    [reveal, R] = useState(false),
    [learned, L] = useState({});
  useEffect(() => {
    Store.getItem("known").then((s) => L(JSON.parse(s || "{}")));
    return () => {
      Speech.stop();
    };
  }, []);
  function move(n) {
    Speech.stop();
    I(n);
    R(false);
  }
  const speak = (z) => {
    Speech.stop();
    Speech.speak(z, { language: "zh-CN", rate: 0.85 });
  };
  const button = (s, f, active = false) => (
    <Pressable
      key={s}
      onPress={f}
      style={[css.button, active && { backgroundColor: "#007654" }]}
    >
      <Text style={{ fontWeight: "600", color: active ? "white" : "#00684d" }}>
        {s}
      </Text>
    </Pressable>
  );
  const deck = [words, talks, grammar, jobs][tab],
    a = deck?.[i];
  return (
    <SafeAreaView style={css.screen}>
      <Text style={css.title}>工厂汉语 · Factory Chinese</Text>
      <View style={css.row}>
        {["Words", "Role-play", "Grammar", "Interview", "Full web app"].map(
          (s, j) =>
            button(
              s,
              () => {
                move(0);
                T(j);
              },
              tab === j,
            ),
        )}
      </View>
      {tab === 4 ? (
        host ? (
          <WebView
            source={{ uri: host }}
            style={{ flex: 1 }}
            originWhitelist={["https://*"]}
          />
        ) : (
          <Text style={css.text}>
            Set EXPO_PUBLIC_SCHOOL_URL to the HTTPS address of your hosted
            website for account and online tools. The four course tabs work
            offline.
          </Text>
        )
      ) : (
        <ScrollView contentContainerStyle={{ padding: 18 }}>
          <Text style={css.text}>
            {i + 1} / {deck.length}　·　{Object.keys(learned).length} words
            learned
          </Text>
          <View style={css.panel}>
            {tab === 0 && (
              <>
                <Text>{a.cat}</Text>
                <Text style={css.han}>{a.z}</Text>
                {button("Listen", () => speak(a.z))}
                {reveal && (
                  <Text style={css.text}>
                    {a.p}　{a.k}　{a.e}
                  </Text>
                )}
                {button("Flip card", () => R(!reveal))}
                {button(
                  learned[i] ? "Learned ✓" : "Mark learned",
                  async () => {
                    let k = { ...learned };
                    if (k[i]) delete k[i];
                    else k[i] = 1;
                    await Store.setItem("known", JSON.stringify(k));
                    L(k);
                  },
                  true,
                )}
              </>
            )}
            {tab === 1 && (
              <>
                <Text style={css.title}>{a.title}</Text>
                {a.lines.map((l, j) => (
                  <View key={j}>
                    <Text style={css.text}>
                      {j % 2 ? "B" : "A"} · {l.z}
                    </Text>
                    {button("Listen", () => speak(l.z))}
                    {reveal && (
                      <Text style={css.text}>
                        {l.p}
                        {"\n"}
                        {l.k}
                        {"\n"}
                        {l.e}
                      </Text>
                    )}
                  </View>
                ))}
                {button("Translation", () => R(!reveal))}
              </>
            )}
            {tab === 2 &&
              a.map((x, j) => (
                <Text
                  key={j}
                  style={css.text}
                  onPress={() => j >= 3 && speak(x)}
                >
                  {x}
                </Text>
              ))}
            {tab === 3 && (
              <>
                <Text>{a[2]}</Text>
                <Text style={css.text} onPress={() => speak(a[0])}>
                  {a[0]}
                </Text>
                {button("Model answer", () => {
                  R(true);
                  speak(a[1]);
                })}
                {reveal && <Text style={css.text}>{a[1]}</Text>}
              </>
            )}
          </View>
          <View style={css.row}>
            {button("← Previous", () =>
              move((i + deck.length - 1) % deck.length),
            )}
            {button("Next →", () => move((i + 1) % deck.length), true)}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
const css = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f4faf7",
    paddingTop: StatusBar.currentHeight || 0,
  },
  title: { fontSize: 21, fontWeight: "bold", color: "#164e40", margin: 14 },
  text: { fontSize: 18, lineHeight: 31, color: "#25493e", margin: 10 },
  han: { fontSize: 42, textAlign: "center", margin: 20 },
  panel: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 18,
    marginVertical: 15,
  },
  button: {
    padding: 13,
    backgroundColor: "#daf5e9",
    borderRadius: 12,
    margin: 4,
    alignItems: "center",
  },
  row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
});
