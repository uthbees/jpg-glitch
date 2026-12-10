// Unit tests
describe('The object util', () => {
    let objectUtil;
    
    beforeAll(() => {
        global.define = function (fn) {
            objectUtil = fn();
        };
        jest.isolateModules(function () {
            require("../scripts/util/object.js");
        });
        delete global.define;
    });
    
    describe('getObjectByString', () => {
        it('returns the object if given a non-string for indexing', () => {
            const testObject = getTestObject();
            expect(objectUtil.getObjectByString(7, testObject)).toBe(testObject);
        });
        
        it('follows dotted property strings', () => {
            const testObject = getTestObject();
            expect(objectUtil.getObjectByString('a.a1.a1_1', testObject)).toEqual('a1_1_val');
            expect(objectUtil.getObjectByString('b.b1', testObject)).toEqual('b1_val');
            expect(objectUtil.getObjectByString('foo', testObject)).toEqual(undefined);
        });
        
        it('ignores leading dots', () => {
            const testObject = getTestObject();
            expect(objectUtil.getObjectByString('.a.a1.a1_1', testObject)).toEqual('a1_1_val');
        });
        
        it('converts indices to properties', () => {
            const testObject = getTestObject();
            expect(objectUtil.getObjectByString('a[a1].a1_1', testObject)).toEqual('a1_1_val');
        });
    });
    
    describe('getCopy', () => {
        it('returns a copy of the object', () => {
            const testObject = getTestObject();
            expect(objectUtil.getCopy(testObject)).toEqual(testObject);
            expect(objectUtil.getCopy(testObject)).not.toBe(testObject);
        });
    });
    
    describe('isEqual', () => {
        it('checks for deep equality', () => {
            const testObject = getTestObject();
            let testObject2 = getTestObject();
            expect(objectUtil.isEqual(testObject, testObject2)).toBe(true);
            testObject2.d = 'foo';
            expect(objectUtil.isEqual(testObject, testObject2)).toBe(false);
        });
    });
    
    describe('merge', () => {
        it('recursively merges two objects', () => {
            const testObject = getTestObject();
            const testObject2 = {foo: 'foo', bar: {bar_1: 'bar_1', bar_2: 'bar_2'}};
            const merged = objectUtil.merge(testObject, testObject2);
            
            expect(merged).not.toBe(testObject);
            expect(merged).not.toBe(testObject2);
            expect(merged.a.a1.a1_1).toEqual('a1_1_val');
            expect(merged.bar.bar_1).toEqual('bar_1');
        });

        it('keeps values from the first object in case of conflict', () => {
            const testObject = getTestObject();
            const testObject2 = {foo: 'foo', c: 'bar'};
            const merged = objectUtil.merge(testObject, testObject2);
            
            expect(merged.c).toEqual('c_val');
            expect(merged.foo).toEqual('foo');
        });
    });
});

function getTestObject() {
    return {
        a: {
            a1: {
                a1_1: 'a1_1_val',
            }
        },
        b: {
            b1: 'b1_val'
        },
        c: 'c_val',
    };
}
